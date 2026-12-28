import { type JSX, render } from "@solidjs/web"
import { flush } from "solid-js"

const mounted = new Set<() => void>()

export function mount(node: () => JSX.Element) {
  const container = document.body.appendChild(document.createElement("div"))
  const dispose = render(node, container)
  flush()
  const unmount = () => {
    if (!mounted.delete(unmount)) return
    dispose()
    flush()
    container.remove()
  }
  mounted.add(unmount)
  return { container, unmount }
}

export function unmountAll() {
  for (const unmount of mounted) unmount()
}

export async function settle(ms = 50) {
  await new Promise((resolve) => setTimeout(resolve, ms))
  flush()
}

export function stubResizeObserver() {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

export const find = (text: string) =>
  [...document.querySelectorAll<HTMLElement>("button, [role=menuitem], [role=menuitemradio]")].find(
    (el) => el.textContent === text,
  )!

export async function click(text: string) {
  find(text).click()
  await settle()
}

export async function press(key: string) {
  document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))
  await settle()
}
