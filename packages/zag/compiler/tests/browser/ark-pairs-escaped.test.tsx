import { page, userEvent } from "vitest/browser"

import ArkPairsEscaped from "./fixtures/ark-pairs-escaped.tsx"
import CompiledArkPairsEscaped from "./fixtures/ark-pairs-escaped.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const fixture = { runtime: ArkPairsEscaped, compiled: CompiledArkPairsEscaped as typeof ArkPairsEscaped }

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

describe("ark Roots whose context user code reads through the context hook", () => {
  test("the compiled variant pairs no Root and keeps Ark's Roots and Parts on the shared machine hooks", () => {
    expect([...(globalThis.__zagHookModules ?? [])].sort()).toEqual([
      "zag:hook/checkbox.js",
      "zag:hook/dialog.js",
      "zag:hook/popover.js",
      "zag:hook/presence.js",
      "zag:hook/switch.js",
      "zag:hook/tabs.js",
      "zag:hook/toggle-group.js",
      "zag:hook/tooltip.js",
    ])
  })

  test("tabs", async () => {
    await expectParity(fixture, { pair: "tabs" }, [
      tab("Escaped B"),
      press("ArrowLeft"),
      button("Escaped tabs escaped-a"),
      tab("Sibling B"),
    ])
  })

  test("checkbox", async () => {
    await expectParity(fixture, { pair: "checkbox" }, [
      text("Escaped check"),
      button("Escaped checkbox true"),
      button("Escaped checkbox false"),
    ])
  })

  test("switch", async () => {
    await expectParity(fixture, { pair: "switch" }, [
      text("Escaped label"),
      button("Escaped switch true"),
      text("Escaped label"),
    ])
  })

  test("toggle group", async () => {
    await expectParity(fixture, { pair: "toggle-group" }, [
      button("Escaped bold"),
      button("Escaped toggle escaped-bold"),
      button("Escaped bold"),
    ])
  })

  test("popover", async () => {
    await expectParity(fixture, { pair: "popover" }, [
      button("Escaped trigger ▾"),
      button("close escaped"),
      button("Escaped popover false"),
      button("Outside"),
    ])
  })

  test("dialog", async () => {
    await expectParity(fixture, { pair: "dialog" }, [
      button("Escaped trigger"),
      button("close escaped"),
      button("Escaped dialog false"),
      press("Escape"),
    ])
  })
})
