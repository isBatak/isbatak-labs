import { type App, type Component, createApp, nextTick } from "vue"

const mounted = new Set<() => void>()

/** Panda's recipe context injects without a default. */
const pandaWarning = 'injection "Symbol(PropsContext)" not found'

type State = Record<string, unknown>

/** Mounts a template with the components it uses. A Vue warning of ours fails the test. */
export function mount(template: string, components: Record<string, unknown>, state: State | (() => State) = {}) {
  const container = document.body.appendChild(document.createElement("div"))
  const app: App = createApp({ template, setup: typeof state === "function" ? state : () => state })
  for (const [name, value] of Object.entries(components)) {
    if (/^[A-Z]/.test(name) && isNamespace(value)) {
      for (const [part, component] of Object.entries(value)) app.component(name + part, component as Component)
    } else app.component(name, value as Component)
  }
  app.config.warnHandler = (message) => {
    if (message.startsWith(pandaWarning)) return
    throw new Error(message)
  }
  app.mount(container)
  mounted.add(() => {
    app.unmount()
    container.remove()
  })
  return container
}

const isNamespace = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && ("Root" in value || "Group" in value)

export function unmountAll() {
  for (const unmount of mounted) unmount()
  mounted.clear()
}

export async function settle(ms = 50) {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, ms))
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
