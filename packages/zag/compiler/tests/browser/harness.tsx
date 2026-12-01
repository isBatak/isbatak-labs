import { expect } from "vitest"
import { StrictMode, type ComponentType } from "react"
import { createRoot } from "react-dom/client"

export type Log = (name: string, details?: unknown) => void

export interface FixtureProps {
  log: Log
}

export interface Step {
  name: string
  run: () => Promise<unknown> | unknown
}

export interface Snapshot {
  step: string
  dom: string
  focus: string
  calls: string[]
}

const settle = async () => {
  for (let pass = 0; pass < 2; pass++) {
    await new Promise((resolve) => requestAnimationFrame(resolve))
    await new Promise((resolve) => setTimeout(resolve))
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
  if (element instanceof HTMLInputElement) attributes.push(`.value="${element.value}"`, `.checked=${element.checked}`)
  const open = [element.localName, ...attributes].join(" ")
  const children = Array.from(element.childNodes).flatMap((child) => {
    if (child instanceof Element) return [serializeElement(child, depth + 1)]
    const text = child.nodeType === Node.TEXT_NODE ? child.textContent?.trim() : ""
    return text ? [`${"  ".repeat(depth + 1)}${JSON.stringify(text)}`] : []
  })
  if (children.length === 0) return `${indent}<${open} />`
  return [`${indent}<${open}>`, ...children, `${indent}</${element.localName}>`].join("\n")
}

const serializeBody = () =>
  Array.from(document.body.children)
    .filter((element) => element.localName !== "script" && element.localName !== "style")
    .map((element) => serializeElement(element, 0))
    .join("\n")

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
): Promise<Snapshot[]> => {
  const calls: string[] = []
  const log: Log = (name, details) => {
    calls.push(`${name} ${serializeValue(details)}`)
  }
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container)
  const snapshots: Snapshot[] = []
  const record = (step: string) => {
    snapshots.push({ step, dom: serializeBody(), focus: describeFocus(), calls: calls.splice(0) })
  }
  try {
    root.render(
      <StrictMode>
        <Component {...({ ...props, log } as P)} />
      </StrictMode>,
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
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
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
) => {
  const runtime = await runVariant(variants.runtime, props, steps)
  const compiled = await runVariant(variants.compiled, props, steps)
  return { runtime, compiled }
}

export const expectParity = async <P extends FixtureProps>(
  variants: Variants<P>,
  props: Omit<P, "log">,
  steps: Step[],
) => {
  const { runtime, compiled } = await compareVariants(variants, props, steps)
  expect(compiled).toEqual(runtime)
  return runtime
}
