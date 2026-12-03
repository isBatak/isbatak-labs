import { page, userEvent } from "vitest/browser"

import ArkBarrelTabs from "./fixtures/ark-tabs-barrel.tsx"
import CompiledArkBarrelTabs from "./fixtures/ark-tabs-barrel.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const tabs = { runtime: ArkBarrelTabs, compiled: CompiledArkBarrelTabs as typeof ArkBarrelTabs }

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("tab", { name })),
})

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

describe("ark tabs through a user barrel", () => {
  test("the compiled variant pairs Tabs.Root with its parts through the barrel", () => {
    expect([...(globalThis.__zagHookModules ?? [])].sort()).toEqual([
      "zag:hook/TabIndicator.js",
      "zag:hook/TabList.js",
      "zag:hook/TabTrigger.js",
      "zag:hook/TabsRoot.js",
      "zag:hook/presence.js",
      "zag:hook/tabs.js",
    ])
  })

  test("click selects a tab and ignores a disabled one", async () => {
    await expectParity(tabs, {}, [click("B"), click("B"), click("D"), click("A")])
  })

  test("arrow keys move focus, skip disabled tabs and loop", async () => {
    await expectParity(tabs, {}, [click("A"), press("ArrowRight"), press("ArrowRight"), press("ArrowLeft")])
  })

  test("lazyMount with unmountOnExit removes a panel once it is deselected", async () => {
    await expectParity(tabs, { lazyMount: true, unmountOnExit: true }, [click("B"), click("A")])
  })
})
