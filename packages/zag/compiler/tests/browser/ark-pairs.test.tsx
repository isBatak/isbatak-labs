import { page, userEvent } from "vitest/browser"

import ArkPairs from "./fixtures/ark-pairs.tsx"
import CompiledArkPairs from "./fixtures/ark-pairs.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const fixture = { runtime: ArkPairs, compiled: CompiledArkPairs as typeof ArkPairs }

const tab = (name: string): Step => ({
  name: `click tab ${name}`,
  run: () => userEvent.click(page.getByRole("tab", { name })),
})

const button = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

const text = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByText(name, { exact: true })),
})

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

describe("ark Root/Part pairs: hooked, paired, split across components and escaped through a context render prop", () => {
  test("isolated Roots become hooks, Roots next to other components keep a copy, escaped Roots stay on Ark", () => {
    expect([...(globalThis.__zagHookModules ?? [])].sort()).toEqual([
      "zag:hook/CheckboxRoot.js",
      "zag:hook/DialogRoot.js",
      "zag:hook/PopoverRoot.js",
      "zag:hook/SwitchRoot.js",
      "zag:hook/TabsRoot.js",
      "zag:hook/ToggleGroupRoot.js",
      "zag:hook/TooltipRoot.js",
      "zag:hook/checkbox.js",
      "zag:hook/dialog.js",
      "zag:hook/popover.js",
      "zag:hook/presence.js",
      "zag:hook/slot.js",
      "zag:hook/switch.js",
      "zag:hook/tabs.js",
      "zag:hook/toggle-group.js",
      "zag:hook/tooltip.js",
      "zag:hook/unmountedProps.js",
      "zag:hook/useCheckboxRoot.js",
      "zag:hook/useDialogRoot.js",
      "zag:hook/usePopoverRoot.js",
      "zag:hook/useSwitchRoot.js",
      "zag:hook/useTabsRoot.js",
      "zag:hook/useToggleGroupRoot.js",
      "zag:hook/useTooltipRoot.js",
      "zag:hook/zag-caliper.js",
    ])
  })

  test("tabs", async () => {
    await expectParity(fixture, { pair: "tabs" }, [
      tab("Hooked B"),
      press("ArrowLeft"),
      tab("Paired B"),
      press("ArrowLeft"),
      tab("Split B"),
      press("ArrowRight"),
      press("Enter"),
      tab("Split A"),
      tab("Escaped B"),
      press("Home"),
    ])
  })

  test("checkbox", async () => {
    await expectParity(fixture, { pair: "checkbox" }, [
      text("Hooked check"),
      text("Paired check"),
      text("Split check"),
      text("Escaped check"),
      text("Hooked check"),
      text("Paired check"),
      text("Split check"),
    ])
  })

  test("switch", async () => {
    await expectParity(fixture, { pair: "switch" }, [
      text("Hooked switch"),
      text("Paired switch"),
      text("Split switch"),
      text("Escaped switch"),
      text("Split switch"),
    ])
  })

  test("toggle group", async () => {
    await expectParity(fixture, { pair: "toggle-group" }, [
      button("Hooked bold"),
      button("Hooked italic"),
      button("Paired bold"),
      button("Paired italic"),
      button("Split bold"),
      button("Split italic"),
      button("Escaped italic"),
      press("ArrowLeft"),
      press("Enter"),
    ])
  })

  test("popover", async () => {
    await expectParity(fixture, { pair: "popover" }, [
      button("Hooked popover"),
      button("close hooked"),
      button("Paired popover ▾"),
      button("close paired"),
      button("Split popover"),
      button("Outside"),
      button("Escaped popover"),
      press("Escape"),
      button("Split popover"),
      button("close split"),
    ])
  })

  test("dialog", async () => {
    await expectParity(fixture, { pair: "dialog" }, [
      button("Hooked dialog"),
      press("Escape"),
      button("Paired dialog"),
      button("close paired"),
      button("Split dialog"),
      press("Escape"),
      button("Escaped dialog"),
      button("close escaped"),
    ])
  })

  test("caliper", async () => {
    await expectParity(fixture, { pair: "caliper" }, [
      button("Paired measurements"),
      button("Split measurements"),
      button("Paired measurements"),
    ])
  })
})
