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
