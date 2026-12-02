import { page, userEvent } from "vitest/browser"

import ArkControlledToggleGroup from "./fixtures/ark-toggle-group-controlled.tsx"
import CompiledArkControlledToggleGroup from "./fixtures/ark-toggle-group-controlled.tsx?zag=compiled"
import ArkToggleGroup from "./fixtures/ark-toggle-group.tsx"
import CompiledArkToggleGroup from "./fixtures/ark-toggle-group.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const toggleGroupFixture = { runtime: ArkToggleGroup, compiled: CompiledArkToggleGroup as typeof ArkToggleGroup }
const controlledToggleGroup = {
  runtime: ArkControlledToggleGroup,
  compiled: CompiledArkControlledToggleGroup as typeof ArkControlledToggleGroup,
}

const click = (name: string, force = false): Step => ({
  name: `click ${name}${force ? " (forced)" : ""}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true }), { force }),
})

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const tab: Step = { name: "Tab", run: () => userEvent.tab() }

const shiftTab: Step = { name: "Shift+Tab", run: () => userEvent.tab({ shift: true }) }

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) =>
  new RegExp(`data-testid="${testId}">(?:\\n\\s*"([^"]*)")?`).exec(dom)?.[1] ?? ""

const values = (dom: string) => [testIdText(dom, "parent-value"), testIdText(dom, "api-value")]

describe("ark toggle-group", () => {
  test("the compiled variant runs Ark's useToggleGroup through the compiler", () => {
    expect([...(globalThis.__zagCompiledModules ?? [])].sort()).toEqual([
      "dist/components/toggle-group/use-toggle-group.js",
    ])
  })

  test("clicking items selects one value and deselects it again", async () => {
    const snapshots = await expectParity(toggleGroupFixture, {}, [click("Bold"), click("Italic"), click("Italic")])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click Bold", ['onValueChange {"value":["bold"]}']],
      ["click Italic", ['onValueChange {"value":["italic"]}']],
      ["click Italic", ['onValueChange {"value":[]}']],
    ])
  })

  test("multiple and setValue", async () => {
    await expectParity(toggleGroupFixture, { multiple: true }, [
      click("Bold"),
      click("Underline"),
      click("Bold"),
      click("Set"),
    ])
  })

  test("Tab into the root focuses the first item, then roving focus with arrows, Home and End", async () => {
    await expectParity(toggleGroupFixture, {}, [
      click("Disable items"),
      click("Disable items"),
      tab,
      press("ArrowRight"),
      press("ArrowRight"),
      press("ArrowLeft"),
      press("Home"),
      press("End"),
      press("Space"),
      tab,
      shiftTab,
    ])
  })

  test("rtl from the locale flips horizontal arrows", async () => {
    await expectParity(toggleGroupFixture, { locale: "ar-SA" }, [
      click("Bold"),
      press("ArrowLeft"),
      press("ArrowRight"),
    ])
  })

  test("vertical orientation with loopFocus false", async () => {
    await expectParity(toggleGroupFixture, { orientation: "vertical", loopFocus: false }, [
      click("Bold"),
      press("ArrowUp"),
      press("ArrowDown"),
      press("End"),
      press("ArrowDown"),
    ])
  })

  test("inside a toolbar Home and End are ignored", async () => {
    await expectParity(toggleGroupFixture, { toolbar: true }, [click("Italic"), press("Home"), press("ArrowRight")])
  })

  test("disabling every item resets the root tab stop through the mutation observer", async () => {
    await expectParity(toggleGroupFixture, {}, [click("Italic"), click("Disable items"), click("Disable items"), tab])
  })

  test("a disabled group ignores clicks", async () => {
    await expectParity(toggleGroupFixture, { disabled: true }, [click("Bold", true), click("Set")])
  })
})

describe("ark controlled toggle-group", () => {
  test("a parent that follows onValueChange", async () => {
    const snapshots = await expectParity(controlledToggleGroup, { initialValue: [], follow: true }, [
      click("Bold"),
      click("Parent italic"),
      click("Italic"),
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["", ""],
      ["bold", "bold"],
      ["italic", "italic"],
      ["", ""],
    ])
  })

  test("a parent that ignores onValueChange keeps its value", async () => {
    const snapshots = await expectParity(controlledToggleGroup, { initialValue: ["bold"], follow: false }, [
      click("Italic"),
      click("Parent italic"),
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["bold", "bold"],
      ["bold", "bold"],
      ["italic", "italic"],
    ])
  })
})
