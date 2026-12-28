import { flushSync, mount as start, unmount as stop } from "svelte"
import { client } from "./client"
import { component } from "./compile"

const mounted = new Set<() => void>()

/** Mounts a template with the names it uses. A Svelte warning fails the test. */
export function mount(template: string, scope: Record<string, unknown> = {}) {
  const container = document.body.appendChild(document.createElement("div"))
  const app = start(component(template, Object.keys(scope), client, "client"), { target: container, props: scope })
  flushSync()
  const unmount = () => {
    if (!mounted.delete(unmount)) return
    void stop(app)
    flushSync()
    container.remove()
  }
  mounted.add(unmount)
  return { container, unmount }
}

/** An object whose fields a test can change, to pass to `mount`. */
export function reactive<T extends object>(value: T): T {
  const state = $state(value)
  return state
}

export function unmountAll() {
  for (const unmount of mounted) unmount()
}

export async function settle(ms = 50) {
  flushSync()
  await new Promise((resolve) => setTimeout(resolve, ms))
  flushSync()
}

/** The markup without Svelte's comments and empty text. */
export const html = (element: Element) => element.innerHTML.replace(/<!--.*?-->/g, "").trim()
