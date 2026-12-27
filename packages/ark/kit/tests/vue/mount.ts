import { type App, type Component, createApp, nextTick } from "vue"

const mounted = new Set<() => void>()

/** Mounts a component, or a template with what it uses. */
export function mount(component: Component) {
  const container = document.body.appendChild(document.createElement("div"))
  const app: App = createApp(component)
  app.config.warnHandler = (message) => {
    if (!message.startsWith("Unhandled error")) throw new Error(message)
  }
  app.mount(container)
  const unmount = () => {
    if (!mounted.delete(unmount)) return
    app.unmount()
    container.remove()
  }
  mounted.add(unmount)
  return { container, unmount }
}

export function unmountAll() {
  for (const unmount of mounted) unmount()
}

export async function settle(ms = 50) {
  await nextTick()
  await new Promise((resolve) => setTimeout(resolve, ms))
}

/** The components of parts by the name a template uses, such as `TabsTrigger`. */
export function named(name: string, parts: object) {
  const components = Object.entries(parts).filter(([key]) => /^[A-Z]/.test(key))
  return Object.fromEntries(components.map(([key, component]) => [name + key, component as Component]))
}
