import { type Component, flushSync, mount as start, unmount as stop } from "svelte"
import { compile } from "svelte/compiler"
import { client } from "./client"

const mounted = new Set<() => void>()

function component(template: string, names: string[]) {
  const source = `<script>let { ${names.join(", ")} } = $props()</script>\n${template}`
  const { js } = compile(source, { generate: "client", runes: true, name: "Fixture", filename: "fixture.svelte" })
  const body = js.code.replace(/^import .*$/gm, "").replace("export default function", "return function")
  return new Function("$", body)(client) as Component<any>
}

/** Mounts a template with the names it uses. */
export function mount(template: string, scope: Record<string, unknown> = {}) {
  const container = document.body.appendChild(document.createElement("div"))
  const app = start(component(template, Object.keys(scope)), { target: container, props: scope })
  flushSync()
  mounted.add(() => {
    void stop(app)
    flushSync()
    container.remove()
  })
  return container
}

/** An object whose fields a test can change and a template can bind. */
export function reactive<T extends object>(value: T): T {
  const state = $state(value)
  return state
}

export function unmountAll() {
  for (const unmount of mounted) unmount()
  mounted.clear()
}

export async function settle(ms = 50) {
  flushSync()
  await new Promise((resolve) => setTimeout(resolve, ms))
  flushSync()
}

export async function click(element: HTMLElement) {
  element.focus()
  element.click()
  await settle()
}

export function stubResizeObserver() {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}
