import { expect } from "vitest"
import { page, userEvent } from "vitest/browser"
import { Fragment, StrictMode, type ComponentType } from "react"
import { createRoot } from "react-dom/client"

export type Log = (name: string, details?: unknown) => void

export interface FixtureProps {
  log: Log
}

export interface Step {
  name: string
  run: () => Promise<unknown> | unknown
}

export interface RunOptions {
  strict?: boolean
}

export interface Snapshot {
  step: string
  dom: string
  focus: string
  calls: string[]
}

const realSetTimeout = globalThis.setTimeout
const realRequestAnimationFrame = globalThis.requestAnimationFrame

const nextFrame = async () => {
  await new Promise((resolve) => realRequestAnimationFrame(resolve))
  await new Promise((resolve) => realSetTimeout(resolve))
}

const settle = async () => {
  for (let pass = 0; pass < 2; pass++) await nextFrame()
  const deadline = performance.now() + 2000
  while (document.getAnimations().length > 0) {
    if (performance.now() > deadline) throw new Error("animations did not finish within 2s")
    await Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined)))
    for (let pass = 0; pass < 2; pass++) await nextFrame()
  }
}

const describeNode = (node: Element) => {
  const id = node.getAttribute("id")
  return id ? `${node.localName}#${id}` : node.localName
}

const serializeValue = (value: unknown) =>
  JSON.stringify(value, (_key, item: unknown) => {
    if (item instanceof Element) return `<${describeNode(item)}>`
    if (item instanceof Event) return `[${item.type} event]`
    if (typeof item === "function") return "[function]"
    if (item === undefined) return "[undefined]"
    return item
  }) ?? "[undefined]"

const serializeElement = (element: Element, depth: number): string => {
  const indent = "  ".repeat(depth)
  const attributes = Array.from(element.attributes)
    .map((attribute) => `${attribute.name}="${attribute.value}"`)
    .sort()
  if (element instanceof HTMLInputElement)
    attributes.push(
      `.value="${element.value}"`,
      `.checked=${element.checked}`,
      `.indeterminate=${element.indeterminate}`,
    )
  if (element instanceof HTMLSelectElement)
    attributes.push(`.selected="${Array.from(element.selectedOptions, (option) => option.value).join(",")}"`)
  const open = [element.localName, ...attributes].join(" ")
  const children = Array.from(element.childNodes).flatMap((child) => {
    if (child instanceof Element) return [serializeElement(child, depth + 1)]
    const text = child.nodeType === Node.TEXT_NODE ? child.textContent?.trim() : ""
    return text ? [`${"  ".repeat(depth + 1)}${JSON.stringify(text)}`] : []
  })
  if (children.length === 0) return `${indent}<${open} />`
  return [`${indent}<${open}>`, ...children, `${indent}</${element.localName}>`].join("\n")
}

const serializeAttributes = (element: Element) =>
  [
    element.localName,
    ...Array.from(element.attributes)
      .map((attribute) => `${attribute.name}="${attribute.value}"`)
      .sort(),
  ].join(" ")

const serializeBody = () =>
  [
    `[${serializeAttributes(document.documentElement)}]`,
    `[${serializeAttributes(document.body)}]`,
    ...Array.from(document.body.children)
      .filter((element) => element.localName !== "script" && element.localName !== "style")
      .map((element) => serializeElement(element, 0)),
  ].join("\n")

const resetFocus = () => {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  const tabIndex = document.body.getAttribute("tabindex")
  document.body.tabIndex = -1
  document.body.focus()
  document.body.blur()
  if (tabIndex === null) document.body.removeAttribute("tabindex")
  else document.body.setAttribute("tabindex", tabIndex)
}

const parkPointer = async () => {
  const corner = document.createElement("div")
  corner.style.cssText = "position: fixed; top: 0; left: 0; width: 1px; height: 1px;"
  document.body.append(corner)
  try {
    await userEvent.hover(page.elementLocator(corner))
  } finally {
    corner.remove()
  }
}

const leftoverBodyChildren = () =>
  Array.from(document.body.children).filter(
    (element) => element.localName !== "script" && element.localName !== "style",
  )

const clearLeftovers = async () => {
  const deadline = performance.now() + 2000
  while (leftoverBodyChildren().length > 0 && performance.now() < deadline) await nextFrame()
  for (const element of leftoverBodyChildren()) element.remove()
}

const elementPath = (element: Element): string => {
  const parent = element.parentElement
  if (!parent || element === document.body) return describeNode(element)
  const index = Array.from(parent.children).indexOf(element)
  return `${elementPath(parent)} > ${describeNode(element)}:${index}`
}

const describeFocus = () => {
  const active = document.activeElement
  if (!active || active === document.body) return "body"
  return elementPath(active)
}

export const runVariant = async <P extends FixtureProps>(
  Component: ComponentType<P>,
  props: Omit<P, "log">,
  steps: Step[],
  { strict = true }: RunOptions = {},
): Promise<Snapshot[]> => {
  const calls: string[] = []
  const log: Log = (name, details) => {
    calls.push(`${name} ${serializeValue(details)}`)
  }
  await clearLeftovers()
  resetFocus()
  await parkPointer()
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container)
  const snapshots: Snapshot[] = []
  const record = (step: string) => {
    snapshots.push({ step, dom: serializeBody(), focus: describeFocus(), calls: calls.splice(0) })
  }
  const Mode = strict ? StrictMode : Fragment
  try {
    root.render(
      <Mode>
        <Component {...({ ...props, log } as P)} />
      </Mode>,
    )
    await settle()
    record("mount")
    for (const step of steps) {
      await step.run()
      await settle()
      record(step.name)
    }
  } finally {
    root.unmount()
    container.remove()
    resetFocus()
    await settle()
  }
  return snapshots
}

export interface Variants<P extends FixtureProps> {
  runtime: ComponentType<P>
  compiled: ComponentType<P>
}

export const compareVariants = async <P extends FixtureProps>(
  variants: Variants<P>,
  props: Omit<P, "log">,
  steps: Step[],
  options?: RunOptions,
) => {
  const runtime = await runVariant(variants.runtime, props, steps, options)
  const compiled = await runVariant(variants.compiled, props, steps, options)
  return { runtime, compiled }
}

export const expectParity = async <P extends FixtureProps>(
  variants: Variants<P>,
  props: Omit<P, "log">,
  steps: Step[],
  options?: RunOptions,
) => {
  const { runtime, compiled } = await compareVariants(variants, props, steps, options)
  expect(compiled).toEqual(runtime)
  return runtime
}
