import { page, userEvent } from "vitest/browser"

import ArkControlledSwitch from "./fixtures/ark-switch-controlled.tsx"
import CompiledArkControlledSwitch from "./fixtures/ark-switch-controlled.tsx?zag=compiled"
import ArkSwitch from "./fixtures/ark-switch.tsx"
import CompiledArkSwitch from "./fixtures/ark-switch.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const switchFixture = { runtime: ArkSwitch, compiled: CompiledArkSwitch as typeof ArkSwitch }
const controlledSwitch = {
  runtime: ArkControlledSwitch,
  compiled: CompiledArkControlledSwitch as typeof ArkControlledSwitch,
}

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

const clickText = (text: string, force = false): Step => ({
  name: `click ${text}${force ? " (forced)" : ""}`,
  run: () => userEvent.click(page.getByText(text, { exact: true }), { force }),
})

const hoverLabel: Step = { name: "hover label", run: () => userEvent.hover(page.getByText("Notify")) }

const hoverOutside: Step = { name: "hover outside", run: () => userEvent.hover(page.getByTestId("state")) }

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const tab: Step = { name: "Tab", run: () => userEvent.tab() }

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) =>
  new RegExp(`data-testid="${testId}">(?:\\n\\s*"([^"]*)")?`).exec(dom)?.[1] ?? ""

const values = (dom: string) => [testIdText(dom, "parent-checked"), testIdText(dom, "api-checked")]

describe("ark switch", () => {
  test("the compiled variant runs Ark's useSwitch through the compiler", () => {
    expect([...(globalThis.__zagCompiledModules ?? [])].sort()).toEqual(["dist/components/switch/use-switch.js"])
  })

  test("clicking the label toggles and fires onCheckedChange before the form change", async () => {
    const snapshots = await expectParity(switchFixture, {}, [clickText("Notify"), clickText("Notify")])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click Notify", ['form change {"checked":true}', 'onCheckedChange {"checked":true}']],
      ["click Notify", ['form change {"checked":false}', 'onCheckedChange {"checked":false}']],
    ])
  })

  test("Tab focuses the hidden input and Space toggles it", async () => {
    await expectParity(switchFixture, {}, [click("Fieldset"), click("Fieldset"), tab, tab, tab, press("Space"), tab])
  })

  test("hovering sets data-hover", async () => {
    await expectParity(switchFixture, {}, [hoverLabel, hoverOutside, hoverLabel])
  })

  test("toggleChecked and setChecked dispatch a change event to the input", async () => {
    await expectParity(switchFixture, {}, [click("Toggle"), click("On"), click("Toggle"), clickText("Notify")])
  })

  test("defaultChecked starts checked and form reset restores it", async () => {
    await expectParity(switchFixture, { defaultChecked: true }, [clickText("Notify"), click("Reset"), click("Reset")])
  })

  test("a disabled switch ignores clicks and hover", async () => {
    await expectParity(switchFixture, { disabled: true }, [clickText("Notify", true), hoverLabel])
  })

  test("readOnly blocks clicks", async () => {
    await expectParity(switchFixture, { readOnly: true }, [clickText("Notify"), click("Toggle")])
  })

  test("a disabled fieldset disables the switch", async () => {
    await expectParity(switchFixture, {}, [click("Fieldset"), clickText("Notify", true), click("Fieldset")])
  })

  test("invalid, required, value and rtl from the locale", async () => {
    await expectParity(switchFixture, { invalid: true, required: true, value: "yes", locale: "ar-SA" }, [
      clickText("Notify"),
    ])
  })
})

describe("ark controlled switch", () => {
  test("a parent that follows onCheckedChange", async () => {
    const snapshots = await expectParity(controlledSwitch, { initialChecked: false, follow: true }, [
      clickText("Notify"),
      click("Flip"),
      clickText("Notify"),
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["false", "false"],
      ["true", "true"],
      ["false", "false"],
      ["true", "true"],
    ])
  })

  test("a parent that ignores onCheckedChange keeps its value", async () => {
    const snapshots = await expectParity(controlledSwitch, { initialChecked: true, follow: false }, [
      clickText("Notify"),
      click("Flip"),
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["true", "true"],
      ["true", "true"],
      ["false", "false"],
    ])
  })
})
