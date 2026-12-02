import type * as popover from "@zag-js/popover"
import type * as tabs from "@zag-js/tabs"
import type * as tooltip from "@zag-js/tooltip"
import { createElement, type FunctionComponent } from "react"
import { createRoot } from "react-dom/client"

import type * as Machines from "./machines.tsx"

export const variants = ["runtime", "compiled"] as const

export type Variant = (typeof variants)[number]

export const machineNames = ["tabs", "popover", "tooltip"] as const

export type MachineName = (typeof machineNames)[number]

const loadMachines = async (variant: Variant): Promise<typeof Machines> =>
  variant === "compiled"
    ? ((await import("./machines.tsx?zag=compiled")) as unknown as typeof Machines)
    : await import("./machines.tsx")

const nextMacrotask = () => new Promise<void>((resolve) => setImmediate(resolve))

const settle = async (done: () => boolean) => {
  for (let turn = 0; turn < 100; turn++) {
    if (done()) return
    await nextMacrotask()
  }
  throw new Error("The machine did not reach the expected state within 100 macrotasks")
}

interface Toggle<Api> {
  component: (machines: typeof Machines) => FunctionComponent<Machines.MachineProps<Api>>
  ready: (api: Api) => boolean
  apply: (api: Api, step: number) => void
  reached: (api: Api, step: number) => boolean
}

const tabValues = ["activity", "overview"]

const toggles: { tabs: Toggle<tabs.Api>; popover: Toggle<popover.Api>; tooltip: Toggle<tooltip.Api> } = {
  tabs: {
    component: (machines) => machines.Tabs,
    ready: (api) => api.value === "overview",
    apply: (api, step) => api.setValue(tabValues[step % 2]!),
    reached: (api, step) => api.value === tabValues[step % 2],
  },
  popover: {
    component: (machines) => machines.Popover,
    ready: (api) => !api.open,
    apply: (api, step) => api.setOpen(step % 2 === 0),
    reached: (api, step) => api.open === (step % 2 === 0),
  },
  tooltip: {
    component: (machines) => machines.Tooltip,
    ready: (api) => !api.open,
    apply: (api, step) => api.setOpen(step % 2 === 0),
    reached: (api, step) => api.open === (step % 2 === 0),
  },
}

export interface Mounted {
  container: HTMLElement
  changes: () => number
  transition: () => Promise<void>
  unmount: () => void
}

const mountToggle = async <Api>(toggle: Toggle<Api>, machines: typeof Machines, id: string): Promise<Mounted> => {
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container)
  let latest: Api | undefined
  let changes = 0
  let step = 0
  const current = () => {
    if (!latest) throw new Error("The machine has not rendered yet")
    return latest
  }
  root.render(
    createElement(toggle.component(machines), {
      id,
      onApi: (api: Api) => {
        latest = api
      },
      onChange: () => {
        changes++
      },
    }),
  )
  await settle(() => latest !== undefined && toggle.ready(latest))
  return {
    container,
    changes: () => changes,
    async transition() {
      const target = step++
      toggle.apply(current(), target)
      await settle(() => toggle.reached(current(), target))
    },
    unmount() {
      root.unmount()
      container.remove()
    },
  }
}

export const mount = async (machine: MachineName, variant: Variant): Promise<Mounted> => {
  const machines = await loadMachines(variant)
  const id = `${machine}-${variant}`
  if (machine === "tabs") return mountToggle(toggles.tabs, machines, id)
  if (machine === "popover") return mountToggle(toggles.popover, machines, id)
  return mountToggle(toggles.tooltip, machines, id)
}
