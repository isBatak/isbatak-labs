import { page, userEvent } from "vitest/browser"

import Tabs from "./fixtures/tabs.tsx"
import CompiledTabs from "./fixtures/tabs.tsx?zag=compiled"
import ControlledTabs from "./fixtures/tabs-controlled.tsx"
import CompiledControlledTabs from "./fixtures/tabs-controlled.tsx?zag=compiled"
import BarrelTabs from "./fixtures/tabs-barrel.tsx"
import CompiledBarrelTabs from "./fixtures/tabs-barrel.tsx?zag=compiled"
import SpecialisedTabs from "./fixtures/tabs-specialised.tsx"
import CompiledSpecialisedTabs from "./fixtures/tabs-specialised.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const tabs = { runtime: Tabs, compiled: CompiledTabs as typeof Tabs }
const controlledTabs = { runtime: ControlledTabs, compiled: CompiledControlledTabs as typeof ControlledTabs }
const barrelTabs = { runtime: BarrelTabs, compiled: CompiledBarrelTabs as typeof BarrelTabs }
const specialisedTabs = {
  runtime: SpecialisedTabs,
  compiled: CompiledSpecialisedTabs as typeof SpecialisedTabs,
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

describe("raw tabs", () => {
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

  test("right-to-left reverses horizontal arrows", async () => {
    await expectParity(tabs, { dir: "rtl" }, [click("A"), press("ArrowLeft"), press("ArrowRight")])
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
})

describe("raw tabs imported through barrels", () => {
  test("click, arrow keys, Home and End match the runtime", async () => {
    const snapshots = await expectParity(barrelTabs, {}, [
      click("B"),
      press("ArrowRight"),
      press("ArrowRight"),
      press("Home"),
      press("End"),
      click("A"),
    ])
    expect(calls(snapshots)[1]).toEqual([
      "click B",
      ['onFocusChange {"focusedValue":"b"}', 'onValueChange {"value":"b"}'],
    ])
  })

  test("manual activation selects on Enter", async () => {
    await expectParity(barrelTabs, { activationMode: "manual" }, [
      click("A"),
      press("ArrowRight"),
      press("Enter"),
      press("ArrowLeft"),
      press(" "),
    ])
  })
})

describe("raw tabs specialised on literal props", () => {
  test("vertical manual tabs move with up and down, stop at the edges and select on Enter", async () => {
    const snapshots = await expectParity(specialisedTabs, { kind: "vertical-manual" }, [
      click("A"),
      press("ArrowUp"),
      press("ArrowDown"),
      press("ArrowRight"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("Enter"),
      press("Home"),
      { name: "Space", run: () => userEvent.keyboard(" ") },
      press("End"),
    ])
    const valueChanges = snapshots.flatMap((snapshot) =>
      snapshot.calls.filter((call) => call.startsWith("onValueChange")),
    )
    expect(valueChanges).toEqual(['onValueChange {"value":"d"}', 'onValueChange {"value":"a"}'])
  })

  test("deselectable right-to-left tabs select on focus and clear on a second click", async () => {
    await expectParity(specialisedTabs, { kind: "deselectable-rtl" }, [
      click("A"),
      press("ArrowLeft"),
      press("ArrowLeft"),
      press("ArrowRight"),
      click("D"),
      click("D"),
      press("ArrowUp"),
    ])
  })

  test("a literal value stays put and still reports changes", async () => {
    const snapshots = await expectParity(specialisedTabs, { kind: "fixed-value" }, [
      click("A"),
      press("ArrowRight"),
      click("D"),
    ])
    expect(snapshots.map((snapshot) => testIdText(snapshot.dom, "api-value"))).toEqual(["b", "b", "b", "b"])
  })
})

describe("controlled raw tabs", () => {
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

  test("a controlled value the parent ignores stays put", async () => {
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
    expect(calls(snapshots).at(1)).toEqual([
      "click B",
      ['onFocusChange {"focusedValue":"b"}', 'onValueChange {"value":"b"}'],
    ])
  })
})
