import { page, userEvent } from "vitest/browser"

import ArkSlots from "./fixtures/ark-slots.tsx"
import CompiledArkSlots from "./fixtures/ark-slots.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const fixture = { runtime: ArkSlots, compiled: CompiledArkSlots as typeof ArkSlots }

const tab = (name: string): Step => ({
  name: `click tab ${name}`,
  run: () => userEvent.click(page.getByRole("tab", { name })),
})

const button = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

describe("user components under a paired Root copy", () => {
  test("the compiled variant pairs both Roots and builds the user components outside their render callbacks", () => {
    expect([...(globalThis.__zagHookModules ?? [])].sort()).toEqual([
      "zag:hook/PopoverRoot.js",
      "zag:hook/TabsRoot.js",
      "zag:hook/popover.js",
      "zag:hook/presence.js",
      "zag:hook/slot.js",
      "zag:hook/tabs.js",
      "zag:hook/unmountedProps.js",
    ])
  })

  test("Root updates render the user components as often as Ark does", async () => {
    await expectParity(fixture, {}, [tab("Settings"), tab("Rows"), press("ArrowRight"), press("ArrowLeft")])
  })

  test("a popover nested in the tabs renders its rows as often as Ark does", async () => {
    await expectParity(fixture, {}, [button("Open"), press("Escape"), tab("Settings")])
  })

  test("user state updates still reach every slotted subtree", async () => {
    await expectParity(fixture, {}, [
      button("Add row"),
      tab("Settings"),
      button("Add row"),
      tab("Rows"),
      button("Open"),
    ])
  })
})
