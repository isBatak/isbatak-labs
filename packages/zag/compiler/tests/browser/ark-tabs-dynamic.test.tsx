import { page, userEvent } from "vitest/browser"

import ArkDynamicTabs from "./fixtures/ark-tabs-dynamic.tsx"
import CompiledArkDynamicTabs from "./fixtures/ark-tabs-dynamic.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const tabs = { runtime: ArkDynamicTabs, compiled: CompiledArkDynamicTabs as typeof ArkDynamicTabs }

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("tab", { name })),
})

const lock: Step = { name: "click Lock", run: () => userEvent.click(page.getByRole("button", { name: "Lock" })) }

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

describe("ark tabs with non-literal trigger arguments", () => {
  test("the compiled variant inlines the triggers through splitPartProps", () => {
    expect([...(globalThis.__zagHookModules ?? [])].sort()).toEqual([
      "zag:hook/presence.js",
      "zag:hook/splitPartProps.js",
      "zag:hook/tabs.js",
      "zag:hook/useTabsRoot.js",
    ])
  })

  test("click selects tabs whose value and disabled are expressions", async () => {
    await expectParity(tabs, {}, [click("B"), click("C"), lock, click("A"), lock, click("B"), lock, click("C")])
  })

  test("arrow keys follow disabled arguments that change between undefined, true and false", async () => {
    await expectParity(tabs, { second: "x" }, [
      click("A"),
      press("ArrowRight"),
      lock,
      click("A"),
      press("ArrowRight"),
      press("ArrowRight"),
      lock,
      press("ArrowLeft"),
    ])
  })
})
