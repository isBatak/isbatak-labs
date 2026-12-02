import { page, userEvent } from "vitest/browser"

import { expectParity, type Step } from "./harness.tsx"
import ControlledSwitch from "./fixtures/switch-controlled.tsx"
import CompiledControlledSwitch from "./fixtures/switch-controlled.tsx?zag=compiled"
import Switch from "./fixtures/switch.tsx"
import CompiledSwitch from "./fixtures/switch.tsx?zag=compiled"

const switchFixture = { runtime: Switch, compiled: CompiledSwitch as typeof Switch }
const controlledSwitch = { runtime: ControlledSwitch, compiled: CompiledControlledSwitch as typeof ControlledSwitch }

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

const clickLabel: Step = { name: "click label", run: () => userEvent.click(page.getByText("Notify")) }

const clickLabelForced: Step = {
  name: "click label (forced)",
  run: () => userEvent.click(page.getByText("Notify"), { force: true }),
}

const hoverLabel: Step = { name: "hover label", run: () => userEvent.hover(page.getByText("Notify")) }

const hoverOutside: Step = { name: "hover outside", run: () => userEvent.hover(page.getByTestId("state")) }

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const tab: Step = { name: "Tab", run: () => userEvent.tab() }

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) =>
  new RegExp(`data-testid="${testId}">(?:\\n\\s*"([^"]*)")?`).exec(dom)?.[1] ?? ""

const values = (dom: string) => [testIdText(dom, "parent-checked"), testIdText(dom, "api-checked")]

describe("raw switch", () => {
  test("clicking the label toggles and fires onCheckedChange before the form change", async () => {
    const snapshots = await expectParity(switchFixture, {}, [clickLabel, clickLabel])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click label", ['form change {"checked":true}', 'onCheckedChange {"checked":true}']],
      ["click label", ['form change {"checked":false}', 'onCheckedChange {"checked":false}']],
    ])
  })

  test("Tab focuses the hidden input and Space toggles it with data-active while pressed", async () => {
    await expectParity(switchFixture, {}, [
      click("Toggle"),
      tab,
      tab,
      { name: "Space down", run: () => userEvent.keyboard("{ >}") },
      { name: "Space up", run: () => userEvent.keyboard("{/ }") },
      press("Space"),
      tab,
    ])
  })

  test("hovering sets data-hover", async () => {
    await expectParity(switchFixture, {}, [hoverLabel, hoverOutside, hoverLabel])
  })

  test("toggleChecked and setChecked dispatch a change event to the input", async () => {
    await expectParity(switchFixture, {}, [click("Toggle"), click("On"), click("Toggle"), clickLabel])
  })

  test("defaultChecked starts checked and form reset restores it", async () => {
    await expectParity(switchFixture, { defaultChecked: true }, [
      clickLabel,
      click("Reset"),
      click("Toggle"),
      click("Reset"),
    ])
  })

  test("a disabled switch ignores clicks and hover", async () => {
    await expectParity(switchFixture, { disabled: true }, [clickLabelForced, hoverLabel, click("Toggle")])
  })

  test("readOnly blocks clicks but not the api", async () => {
    await expectParity(switchFixture, { readOnly: true }, [clickLabel, click("Toggle")])
  })

  test("a disabled fieldset disables the switch", async () => {
    await expectParity(switchFixture, {}, [click("Fieldset"), clickLabelForced, click("Fieldset"), clickLabel])
  })

  test("invalid, required, value, label and rtl attributes", async () => {
    await expectParity(switchFixture, { invalid: true, required: true, value: "yes", label: "Alerts", dir: "rtl" }, [
      clickLabel,
    ])
  })
})

describe("raw controlled switch", () => {
  test("a parent that follows onCheckedChange", async () => {
    const snapshots = await expectParity(controlledSwitch, { initialChecked: false, follow: true }, [
      clickLabel,
      click("Flip"),
      click("Toggle"),
      clickLabel,
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["false", "false"],
      ["true", "true"],
      ["false", "false"],
      ["true", "true"],
      ["false", "false"],
    ])
  })

  test("a parent that ignores onCheckedChange keeps its value", async () => {
    const snapshots = await expectParity(controlledSwitch, { initialChecked: true, follow: false }, [
      clickLabel,
      click("Toggle"),
      click("Flip"),
      clickLabel,
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["true", "true"],
      ["true", "true"],
      ["true", "true"],
      ["false", "false"],
      ["false", "false"],
    ])
  })
})
