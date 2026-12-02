import { page, userEvent } from "vitest/browser"

import ControlledCheckbox from "./fixtures/checkbox-controlled.tsx"
import CompiledControlledCheckbox from "./fixtures/checkbox-controlled.tsx?zag=compiled"
import Checkbox from "./fixtures/checkbox.tsx"
import CompiledCheckbox from "./fixtures/checkbox.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const checkbox = { runtime: Checkbox, compiled: CompiledCheckbox as typeof Checkbox }
const controlledCheckbox = {
  runtime: ControlledCheckbox,
  compiled: CompiledControlledCheckbox as typeof ControlledCheckbox,
}

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

const clickLabel: Step = { name: "click label", run: () => userEvent.click(page.getByText("Accept")) }

const clickLabelForced: Step = {
  name: "click label (forced)",
  run: () => userEvent.click(page.getByText("Accept"), { force: true }),
}

const hoverLabel: Step = { name: "hover label", run: () => userEvent.hover(page.getByText("Accept")) }

const hoverOutside: Step = { name: "hover outside", run: () => userEvent.hover(page.getByTestId("state")) }

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const tab: Step = { name: "Tab", run: () => userEvent.tab() }

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) =>
  new RegExp(`data-testid="${testId}">(?:\\n\\s*"([^"]*)")?`).exec(dom)?.[1] ?? ""

const values = (dom: string) => [testIdText(dom, "parent-checked"), testIdText(dom, "api-checked")]

describe("raw checkbox", () => {
  test("clicking the label toggles and fires onCheckedChange before the form change", async () => {
    const snapshots = await expectParity(checkbox, {}, [clickLabel, clickLabel])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click label", ['form change {"checked":true}', 'onCheckedChange {"checked":true}']],
      ["click label", ['form change {"checked":false}', 'onCheckedChange {"checked":false}']],
    ])
  })

  test("Tab focuses the hidden input and Space toggles it", async () => {
    await expectParity(checkbox, {}, [click("Toggle"), tab, tab, press("Space"), press("Space"), tab])
  })

  test("hovering sets data-hover", async () => {
    await expectParity(checkbox, {}, [hoverLabel, hoverOutside, hoverLabel])
  })

  test("toggleChecked and setChecked dispatch a change event to the input", async () => {
    await expectParity(checkbox, {}, [
      click("Toggle"),
      click("Indeterminate"),
      click("Toggle"),
      click("Indeterminate"),
      clickLabel,
    ])
  })

  test("defaultChecked starts checked and form reset restores it", async () => {
    await expectParity(checkbox, { defaultChecked: true }, [
      clickLabel,
      click("Reset"),
      click("Toggle"),
      click("Reset"),
    ])
  })

  test("form reset after starting indeterminate", async () => {
    await expectParity(checkbox, { defaultChecked: "indeterminate" }, [clickLabel, click("Reset")])
  })

  test("a disabled checkbox ignores clicks and hover", async () => {
    await expectParity(checkbox, { disabled: true }, [clickLabelForced, hoverLabel, click("Toggle")])
  })

  test("readOnly blocks clicks but not the api", async () => {
    await expectParity(checkbox, { readOnly: true }, [clickLabel, click("Toggle")])
  })

  test("a disabled fieldset disables the checkbox", async () => {
    await expectParity(checkbox, {}, [click("Fieldset"), clickLabelForced, click("Fieldset"), clickLabel])
  })

  test("invalid, required, value and rtl attributes", async () => {
    await expectParity(checkbox, { invalid: true, required: true, value: "yes", dir: "rtl" }, [clickLabel])
  })
})

describe("raw controlled checkbox", () => {
  test("a parent that follows onCheckedChange", async () => {
    const snapshots = await expectParity(controlledCheckbox, { initialChecked: false, follow: true }, [
      clickLabel,
      click("Indeterminate"),
      clickLabel,
      click("Toggle"),
      click("Check"),
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["false", "false"],
      ["true", "true"],
      ["indeterminate", "indeterminate"],
      ["true", "true"],
      ["false", "false"],
      ["true", "true"],
    ])
  })

  test("a parent that ignores onCheckedChange keeps its value", async () => {
    const snapshots = await expectParity(controlledCheckbox, { initialChecked: true, follow: false }, [
      clickLabel,
      click("Toggle"),
      click("Indeterminate"),
      clickLabel,
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["true", "true"],
      ["true", "true"],
      ["true", "true"],
      ["indeterminate", "indeterminate"],
      ["indeterminate", "indeterminate"],
    ])
  })
})
