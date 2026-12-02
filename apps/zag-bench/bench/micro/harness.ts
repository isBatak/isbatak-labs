import type * as accordion from "@zag-js/accordion"
import type * as checkbox from "@zag-js/checkbox"
import type * as collapsible from "@zag-js/collapsible"
import type * as popover from "@zag-js/popover"
import type * as zagSwitch from "@zag-js/switch"
import type * as tabs from "@zag-js/tabs"
import type * as toggleGroup from "@zag-js/toggle-group"
import type * as tooltip from "@zag-js/tooltip"
import { createElement, type FunctionComponent } from "react"
import { createRoot } from "react-dom/client"

import type { Variant } from "../../src/variants.ts"
import type * as Machines from "./machines.tsx"

export const machineNames = [
  "tabs",
  "popover",
  "tooltip",
  "accordion",
  "checkbox",
  "switch",
  "toggle-group",
  "collapsible",
] as const

export type MachineName = (typeof machineNames)[number]

const loaders: Record<Variant, () => Promise<unknown>> = {
  runtime: () => import("./machines.tsx"),
  rc: () => import("./machines.tsx?variant=rc&micro"),
  zag: () => import("./machines.tsx?variant=zag&micro"),
  "zag-rc": () => import("./machines.tsx?variant=zag-rc&micro"),
  "zag-shared": () => import("./machines.tsx?variant=zag-shared&micro"),
  "zag-shared-rc": () => import("./machines.tsx?variant=zag-shared-rc&micro"),
  "zag-rc-nomemo": () => import("./machines.tsx?variant=zag-rc-nomemo&micro"),
  "zag-shared-rc-nomemo": () => import("./machines.tsx?variant=zag-shared-rc-nomemo&micro"),
}

export const loadMachines = async (variant: Variant) => (await loaders[variant]()) as typeof Machines

const maxTurns = 100

const createSettler = () => {
  let check: (() => void) | undefined
  return {
    committed() {
      check?.()
    },
    settle: (done: () => boolean) =>
      new Promise<void>((resolve, reject) => {
        let turns = 0
        const finish = () => {
          check = undefined
          resolve()
        }
        const attempt = () => {
          if (check === attempt && done()) finish()
        }
        const poll = () => {
          if (check !== attempt) return
          if (done()) return finish()
          if (++turns >= maxTurns) {
            check = undefined
            reject(new Error(`The machine did not reach the expected state within ${maxTurns} macrotasks`))
            return
          }
          setImmediate(poll)
        }
        if (done()) return resolve()
        check = attempt
        setImmediate(poll)
      }),
  }
}

interface Toggle<Api> {
  component: (machines: typeof Machines) => FunctionComponent<Machines.MachineProps<Api>>
  ready: (api: Api) => boolean
  apply: (api: Api, step: number, container: HTMLElement) => void
  reached: (api: Api, step: number, container: HTMLElement) => boolean
}

const tabValues = ["activity", "overview"]

const openToggle = <Api extends { open: boolean; setOpen: (open: boolean) => void }>(
  component: Toggle<Api>["component"],
): Toggle<Api> => ({
  component,
  ready: (api) => !api.open,
  apply: (api, step) => api.setOpen(step % 2 === 0),
  reached: (api, step) => api.open === (step % 2 === 0),
})

const hiddenInput = (container: HTMLElement) => {
  const input = container.querySelector("input")
  if (!input) throw new Error("The machine has no hidden input")
  return input
}

const checkedToggle = <Api extends { checked: boolean | "indeterminate" }>(
  component: Toggle<Api>["component"],
): Toggle<Api> => ({
  component,
  ready: (api) => api.checked === false,
  apply: (_api, _step, container) => hiddenInput(container).click(),
  reached: (api, step, container) =>
    api.checked === (step % 2 === 0) && hiddenInput(container).checked === (step % 2 === 0),
})

const listValues = [["shipping"], []]

const toggles: {
  tabs: Toggle<tabs.Api>
  popover: Toggle<popover.Api>
  tooltip: Toggle<tooltip.Api>
  accordion: Toggle<accordion.Api>
  checkbox: Toggle<checkbox.Api>
  switch: Toggle<zagSwitch.Api>
  "toggle-group": Toggle<toggleGroup.Api>
  collapsible: Toggle<collapsible.Api>
} = {
  tabs: {
    component: (machines) => machines.Tabs,
    ready: (api) => api.value === "overview",
    apply: (api, step) => api.setValue(tabValues[step % 2]!),
    reached: (api, step) => api.value === tabValues[step % 2],
  },
  popover: openToggle((machines) => machines.Popover),
  tooltip: openToggle((machines) => machines.Tooltip),
  accordion: {
    component: (machines) => machines.Accordion,
    ready: (api) => api.value.length === 0,
    apply: (api, step) => api.setValue(listValues[step % 2]!),
    reached: (api, step) => api.value.join() === listValues[step % 2]!.join(),
  },
  checkbox: checkedToggle((machines) => machines.Checkbox),
  switch: checkedToggle((machines) => machines.Switch),
  "toggle-group": {
    component: (machines) => machines.ToggleGroup,
    ready: (api) => api.value.length === 0,
    apply: (api, step) => api.setValue(listValues[step % 2]!),
    reached: (api, step) => api.value.join() === listValues[step % 2]!.join(),
  },
  collapsible: openToggle((machines) => machines.Collapsible),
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
  const { committed, settle } = createSettler()
  const current = () => {
    if (!latest) throw new Error("The machine has not rendered yet")
    return latest
  }
  root.render(
    createElement(toggle.component(machines), {
      id,
      onApi: (api: Api) => {
        latest = api
        committed()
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
      toggle.apply(current(), target, container)
      await settle(() => toggle.reached(current(), target, container))
    },
    unmount() {
      root.unmount()
      container.remove()
    },
  }
}

export const mount = async (machine: MachineName, variant: Variant): Promise<Mounted> =>
  mountToggle(toggles[machine] as Toggle<unknown>, await loadMachines(variant), `${machine}-${variant}`)
