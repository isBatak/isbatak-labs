import { page, userEvent } from "vitest/browser"

import ArkArrowHooks from "./fixtures/ark-arrow-hooks.tsx"
import CompiledArkArrowHooks from "./fixtures/ark-arrow-hooks.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const fixture = { runtime: ArkArrowHooks, compiled: CompiledArkArrowHooks as typeof ArkArrowHooks }

const tab = (name: string): Step => ({
  name: `click tab ${name}`,
  run: () => userEvent.click(page.getByRole("tab", { name })),
})

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

describe("ark Roots in arrow components with an expression body", () => {
  test("the compiled variant calls each Root as a hook", () => {
    expect([...(globalThis.__zagHookModules ?? [])].sort()).toEqual([
      "zag:hook/presence.js",
      "zag:hook/switch.js",
      "zag:hook/tabs.js",
      "zag:hook/useSwitchRoot.js",
      "zag:hook/useTabsRoot.js",
    ])
  })

  test("tabs and switch", async () => {
    await expectParity(fixture, {}, [
      tab("B"),
      press("ArrowRight"),
      { name: "click Pick C", run: () => userEvent.click(page.getByRole("button", { name: "Pick C" })) },
      tab("A"),
      { name: "click Notify", run: () => userEvent.click(page.getByText("Notify")) },
      { name: "click Notify", run: () => userEvent.click(page.getByText("Notify")) },
    ])
  })
})
