import { page, userEvent } from "vitest/browser"

import ArkControlledTabs from "./fixtures/ark-tabs-controlled.tsx"
import CompiledArkControlledTabs from "./fixtures/ark-tabs-controlled.tsx?zag=compiled"
import ArkTabs from "./fixtures/ark-tabs.tsx"
import CompiledArkTabs from "./fixtures/ark-tabs.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const tabs = { runtime: ArkTabs, compiled: CompiledArkTabs as typeof ArkTabs }
const controlledTabs = {
  runtime: ArkControlledTabs,
  compiled: CompiledArkControlledTabs as typeof ArkControlledTabs,
}

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("tab", { name })),
})

const clickButton = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name })),
})

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const tab: Step = { name: "Tab", run: () => userEvent.tab() }

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) =>
  new RegExp(`data-testid="${testId}">\\n\\s*"([^"]*)"`).exec(dom)?.[1]

const values = (dom: string) => [testIdText(dom, "parent-value"), testIdText(dom, "api-value")]

describe("ark tabs", () => {
  test("the compiled variant runs Ark's useTabs and usePresence through the compiler", () => {
    expect([...(globalThis.__zagCompiledModules ?? [])].sort()).toEqual([
      "dist/components/presence/use-presence.js",
      "dist/components/tabs/use-tabs.js",
    ])
  })

  test("click selects a tab and ignores a disabled one", async () => {
    const snapshots = await expectParity(tabs, {}, [click("B"), click("B"), click("D"), click("A")])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click B", ['onFocusChange {"focusedValue":"b"}', 'onValueChange {"value":"b"}']],
      ["click B", []],
      ["click D", ['onFocusChange {"focusedValue":"d"}', 'onValueChange {"value":"d"}']],
      ["click A", ['onFocusChange {"focusedValue":"a"}', 'onValueChange {"value":"a"}']],
    ])
  })

  test("arrow keys move focus, skip disabled tabs and loop with automatic activation", async () => {
    await expectParity(tabs, {}, [
      click("A"),
      press("ArrowRight"),
      press("ArrowRight"),
      press("ArrowRight"),
      press("ArrowLeft"),
      press("ArrowLeft"),
      press("ArrowDown"),
      press("ArrowUp"),
    ])
  })

  test("Home and End jump to the first and last tab", async () => {
    await expectParity(tabs, {}, [click("B"), press("End"), press("Home"), press("End")])
  })

  test("loopFocus false stops at the edges", async () => {
    await expectParity(tabs, { loopFocus: false }, [click("A"), press("ArrowLeft"), press("End"), press("ArrowRight")])
  })

  test("manual activation moves focus without selecting until Enter or Space", async () => {
    const snapshots = await expectParity(tabs, { activationMode: "manual" }, [
      click("A"),
      press("ArrowRight"),
      press("ArrowRight"),
      press("Enter"),
      press("Home"),
      { name: "Space", run: () => userEvent.keyboard(" ") },
    ])
    const valueChanges = snapshots.flatMap((snapshot) =>
      snapshot.calls.filter((call) => call.startsWith("onValueChange")),
    )
    expect(valueChanges).toEqual(['onValueChange {"value":"d"}', 'onValueChange {"value":"a"}'])
  })

  test("vertical orientation uses up and down arrows", async () => {
    await expectParity(tabs, { orientation: "vertical" }, [
      click("A"),
      press("ArrowRight"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowUp"),
    ])
  })

  test("a right-to-left locale from LocaleProvider reverses horizontal arrows", async () => {
    const snapshots = await expectParity(tabs, { locale: "ar-SA" }, [
      click("A"),
      press("ArrowLeft"),
      press("ArrowRight"),
    ])
    expect(snapshots[0]?.dom).toContain('dir="rtl"')
  })

  test("keyboard focus enters on the selected tab and leaves to the panel", async () => {
    await expectParity(tabs, { defaultValue: "b" }, [tab, press("ArrowRight"), tab, tab])
  })

  test("deselectable tabs clear the value on a second click", async () => {
    await expectParity(tabs, { deselectable: true }, [click("B"), click("B"), click("A")])
  })

  test("starts with no selected tab", async () => {
    await expectParity(tabs, { defaultValue: null }, [press("Tab"), click("D")])
  })

  test("lazyMount renders a panel only once it is selected", async () => {
    const snapshots = await expectParity(tabs, { lazyMount: true }, [click("B"), click("D"), click("A")])
    expect(snapshots[0]?.dom).not.toContain("Panel B")
    expect(snapshots[1]?.dom).toContain("Panel B")
  })

  test("lazyMount with unmountOnExit removes a panel once it is deselected", async () => {
    const snapshots = await expectParity(tabs, { lazyMount: true, unmountOnExit: true }, [click("B"), click("A")])
    expect(snapshots[1]?.dom).not.toContain("Panel A")
    expect(snapshots[2]?.dom).not.toContain("Panel B")
  })
})

describe("controlled ark tabs", () => {
  test("a controlled value follows the parent", async () => {
    const snapshots = await expectParity(controlledTabs, { initialValue: "a", follow: true }, [
      click("B"),
      press("ArrowRight"),
      clickButton("Set C"),
      clickButton("Clear"),
      click("A"),
    ])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click B", ['onFocusChange {"focusedValue":"b"}', 'onValueChange {"value":"b"}']],
      ["ArrowRight", ['onFocusChange {"focusedValue":"c"}', 'onValueChange {"value":"c"}']],
      ["click Set C", ['onFocusChange {"focusedValue":null}']],
      ["click Clear", []],
      ["click A", ['onFocusChange {"focusedValue":"a"}', 'onValueChange {"value":"a"}']],
    ])
  })

  test("a controlled value the parent ignores stays put, and Tabs.Context sees it", async () => {
    const snapshots = await expectParity(controlledTabs, { initialValue: "a", follow: false }, [
      click("B"),
      press("ArrowRight"),
      clickButton("Set C"),
    ])
    expect(snapshots.map((snapshot) => [snapshot.step, values(snapshot.dom)])).toEqual([
      ["mount", ["a", "a"]],
      ["click B", ["a", "a"]],
      ["ArrowRight", ["a", "a"]],
      ["click Set C", ["c", "c"]],
    ])
  })
})
