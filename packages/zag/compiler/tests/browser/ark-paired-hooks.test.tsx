import { page, userEvent } from "vitest/browser"

import ArkPairedHooks from "./fixtures/ark-paired-hooks.tsx"
import CompiledArkPairedHooks from "./fixtures/ark-paired-hooks.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const fixture = { runtime: ArkPairedHooks, compiled: CompiledArkPairedHooks as typeof ArkPairedHooks }

const tab = (name: string): Step => ({
  name: `click tab ${name}`,
  run: () => userEvent.click(page.getByRole("tab", { name })),
})

const button = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

const text = (name: string): Step => ({ name: `click ${name}`, run: () => userEvent.click(page.getByText(name)) })

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

describe("ark Roots paired as inline hooks with no provider", () => {
  test("the compiled variant calls each Root as a hook and renders no provider", () => {
    expect([...(globalThis.__zagHookModules ?? [])].sort()).toEqual([
      "zag:hook/checkbox.js",
      "zag:hook/popover.js",
      "zag:hook/presence.js",
      "zag:hook/switch.js",
      "zag:hook/tabs.js",
      "zag:hook/toggle-group.js",
      "zag:hook/unmountedProps.js",
      "zag:hook/useCheckboxRoot.js",
      "zag:hook/usePopoverRoot.js",
      "zag:hook/useSwitchRoot.js",
      "zag:hook/useTabsRoot.js",
      "zag:hook/useToggleGroup.js",
      "zag:hook/useToggleGroupRoot.js",
    ])
  })

  test("controlled tabs follow clicks, keys, the user state and a forwarded ref", async () => {
    await expectParity(fixture, {}, [
      tab("B"),
      press("ArrowRight"),
      button("Pick C"),
      tab("A"),
      press("End"),
      button("Rerender"),
      button("Read ref"),
    ])
  })

  test("vertical tabs", async () => {
    await expectParity(fixture, { orientation: "vertical" }, [tab("B"), press("ArrowDown"), press("ArrowUp")])
  })

  test("checkbox, switch, toggle group and popover trigger", async () => {
    await expectParity(fixture, {}, [
      text("Accept"),
      text("Accept"),
      text("Notify once"),
      button("Rerender"),
      text("Notify again"),
      button("Bold"),
      button("Italic"),
      button("Bold"),
      button("Toggle ▾"),
      press("Escape"),
      button("Toggle ▾"),
      button("Toggle ▾"),
    ])
  })
})
