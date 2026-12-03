import { page, userEvent } from "vitest/browser"

import ControlledToggleGroup from "./fixtures/toggle-group-controlled.tsx"
import CompiledControlledToggleGroup from "./fixtures/toggle-group-controlled.tsx?zag=compiled"
import SpecialisedToggleGroup from "./fixtures/toggle-group-specialised.tsx"
import CompiledSpecialisedToggleGroup from "./fixtures/toggle-group-specialised.tsx?zag=compiled"
import ToggleGroup from "./fixtures/toggle-group.tsx"
import CompiledToggleGroup from "./fixtures/toggle-group.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const toggleGroupFixture = { runtime: ToggleGroup, compiled: CompiledToggleGroup as typeof ToggleGroup }
const specialisedToggleGroup = {
  runtime: SpecialisedToggleGroup,
  compiled: CompiledSpecialisedToggleGroup as typeof SpecialisedToggleGroup,
}
const controlledToggleGroup = {
  runtime: ControlledToggleGroup,
  compiled: CompiledControlledToggleGroup as typeof ControlledToggleGroup,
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

describe("raw toggle-group", () => {
  test("clicking items selects one value and deselects it again", async () => {
    const snapshots = await expectParity(toggleGroupFixture, {}, [click("Bold"), click("Italic"), click("Italic")])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click Bold", ['onValueChange {"value":["bold"]}']],
      ["click Italic", ['onValueChange {"value":["italic"]}']],
      ["click Italic", ['onValueChange {"value":[]}']],
    ])
  })

  test("multiple adds and removes values", async () => {
    await expectParity(toggleGroupFixture, { multiple: true }, [
      click("Bold"),
      click("Underline"),
      click("Bold"),
      click("Set"),
      click("Clear"),
    ])
  })

  test("deselectable false keeps the selected item", async () => {
    await expectParity(toggleGroupFixture, { deselectable: false, defaultValue: ["bold"] }, [
      click("Bold"),
      click("Italic"),
      click("Italic"),
    ])
  })

  test("Tab into the root focuses the first item, then roving focus with arrows, Home and End", async () => {
    await expectParity(toggleGroupFixture, {}, [
      click("Clear"),
      tab,
      tab,
      press("ArrowRight"),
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

  test("loopFocus false stops at the ends", async () => {
    await expectParity(toggleGroupFixture, { loopFocus: false }, [
      click("Bold"),
      press("ArrowLeft"),
      press("End"),
      press("ArrowRight"),
    ])
  })

  test("vertical orientation uses ArrowUp and ArrowDown and rtl flips horizontal arrows", async () => {
    await expectParity(toggleGroupFixture, { orientation: "vertical" }, [
      click("Bold"),
      press("ArrowDown"),
      press("ArrowRight"),
      press("ArrowUp"),
    ])
    await expectParity(toggleGroupFixture, { dir: "rtl" }, [click("Bold"), press("ArrowLeft"), press("ArrowRight")])
  })

  test("rovingFocus false leaves items in the tab order", async () => {
    await expectParity(toggleGroupFixture, { rovingFocus: false }, [click("Clear"), tab, tab, tab, tab, tab])
  })

  test("inside a toolbar the root has no tab stop and Home and End are ignored", async () => {
    await expectParity(toggleGroupFixture, { toolbar: true }, [
      click("Italic"),
      press("Home"),
      press("End"),
      press("ArrowRight"),
      press("ArrowRight"),
    ])
  })

  test("disabling every item resets the root tab stop through the mutation observer", async () => {
    await expectParity(toggleGroupFixture, {}, [
      click("Italic"),
      click("Disable items"),
      click("Disable items"),
      tab,
      shiftTab,
    ])
  })

  test("a disabled group ignores clicks and keys", async () => {
    await expectParity(toggleGroupFixture, { disabled: true }, [click("Bold", true), click("Set"), tab, tab])
  })
})

describe("raw toggle-group specialised on literal props", () => {
  test("without roving focus, Tab visits every item and arrow keys do nothing", async () => {
    const snapshots = await expectParity(specialisedToggleGroup, { kind: "static-focus" }, [
      click("Bold"),
      press("ArrowRight"),
      press("End"),
      tab,
      press("Enter"),
      tab,
      press("Home"),
      shiftTab,
      press("ArrowLeft"),
      click("Set"),
      click("Underline"),
    ])
    expect(snapshots.flatMap((snapshot) => snapshot.calls)).toEqual([
      'onValueChange {"value":["bold"]}',
      'onValueChange {"value":["bold","italic"]}',
      'onValueChange {"value":["italic"]}',
      'onValueChange {"value":["italic","underline"]}',
    ])
  })

  test("a disabled group ignores clicks and keys but still takes setValue", async () => {
    const snapshots = await expectParity(specialisedToggleGroup, { kind: "disabled" }, [
      click("Bold", true),
      click("Italic", true),
      tab,
      press("ArrowRight"),
      click("Set"),
    ])
    expect(snapshots.flatMap((snapshot) => snapshot.calls)).toEqual(['onValueChange {"value":["italic"]}'])
  })
})

describe("raw controlled toggle-group", () => {
  test("a parent that follows onValueChange", async () => {
    const snapshots = await expectParity(controlledToggleGroup, { initialValue: [], follow: true }, [
      click("Bold"),
      click("Parent italic"),
      click("Api bold"),
      click("Bold"),
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["", ""],
      ["bold", "bold"],
      ["italic", "italic"],
      ["bold", "bold"],
      ["", ""],
    ])
  })

  test("a parent that ignores onValueChange keeps its value", async () => {
    const snapshots = await expectParity(controlledToggleGroup, { initialValue: ["bold"], follow: false }, [
      click("Italic"),
      click("Api bold"),
      click("Parent italic"),
      click("Italic"),
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["bold", "bold"],
      ["bold", "bold"],
      ["bold", "bold"],
      ["italic", "italic"],
      ["italic", "italic"],
    ])
  })
})
