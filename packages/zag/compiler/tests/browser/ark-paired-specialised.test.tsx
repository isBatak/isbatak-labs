import { page, userEvent } from "vitest/browser"

import ArkPairedSpecialised from "./fixtures/ark-paired-specialised.tsx"
import CompiledArkPairedSpecialised from "./fixtures/ark-paired-specialised.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const fixture = {
  runtime: ArkPairedSpecialised,
  compiled: CompiledArkPairedSpecialised as typeof ArkPairedSpecialised,
}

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

describe("ark Roots hooked with literal props", () => {
  test("literal props specialise each Root's machine hook through a copy of its use hook", () => {
    expect([...(globalThis.__zagHookModules ?? [])].sort()).toEqual([
      "zag:hook/popover.js",
      "zag:hook/presence.js",
      "zag:hook/switch.js",
      "zag:hook/tabs.js",
      "zag:hook/toggle-group.js",
      "zag:hook/unmountedProps.js",
      "zag:hook/usePopover.js",
      "zag:hook/usePopoverRoot.js",
      "zag:hook/useSwitch.js",
      "zag:hook/useSwitchRoot.js",
      "zag:hook/useTabs.js",
      "zag:hook/useTabsRoot.js",
      "zag:hook/useToggleGroup.js",
      "zag:hook/useToggleGroupRoot.js",
    ])
  })

  test("vertical manual tabs without loop focus", async () => {
    await expectParity(fixture, {}, [
      tab("B"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("Enter"),
      press("ArrowUp"),
      press("ArrowRight"),
      press("Home"),
      press("Space"),
      button("Rerender"),
    ])
  })

  test("vertical multiple toggle group, read-only switch and modal popover", async () => {
    await expectParity(fixture, {}, [
      button("Bold"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("Space"),
      button("Bold"),
      text("Locked"),
      button("Rerender"),
      button("Toggle ▾"),
      press("Escape"),
      button("Toggle ▾"),
      button("Toggle ▾"),
    ])
  })
})
