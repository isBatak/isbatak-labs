import { page, userEvent } from "vitest/browser"

import ArkControlledCheckbox from "./fixtures/ark-checkbox-controlled.tsx"
import CompiledArkControlledCheckbox from "./fixtures/ark-checkbox-controlled.tsx?zag=compiled"
import ArkCheckboxGroup from "./fixtures/ark-checkbox-group.tsx"
import CompiledArkCheckboxGroup from "./fixtures/ark-checkbox-group.tsx?zag=compiled"
import ArkCheckbox from "./fixtures/ark-checkbox.tsx"
import CompiledArkCheckbox from "./fixtures/ark-checkbox.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const checkbox = { runtime: ArkCheckbox, compiled: CompiledArkCheckbox as typeof ArkCheckbox }
const controlledCheckbox = {
  runtime: ArkControlledCheckbox,
  compiled: CompiledArkControlledCheckbox as typeof ArkControlledCheckbox,
}
const checkboxGroup = { runtime: ArkCheckboxGroup, compiled: CompiledArkCheckboxGroup as typeof ArkCheckboxGroup }

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

const clickText = (text: string, force = false): Step => ({
  name: `click ${text}${force ? " (forced)" : ""}`,
  run: () => userEvent.click(page.getByText(text, { exact: true }), { force }),
})

const hoverLabel: Step = { name: "hover label", run: () => userEvent.hover(page.getByText("Accept")) }

const hoverOutside: Step = { name: "hover outside", run: () => userEvent.hover(page.getByTestId("state")) }

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const tab: Step = { name: "Tab", run: () => userEvent.tab() }

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) =>
  new RegExp(`data-testid="${testId}">(?:\\n\\s*"([^"]*)")?`).exec(dom)?.[1] ?? ""

const values = (dom: string) => [testIdText(dom, "parent-checked"), testIdText(dom, "api-checked")]

describe("ark checkbox", () => {
  test("the compiled variant runs Ark's useCheckbox through the compiler", () => {
    expect([...(globalThis.__zagCompiledModules ?? [])].sort()).toEqual(["dist/components/checkbox/use-checkbox.js"])
  })

  test("clicking the label toggles and fires onCheckedChange before the form change", async () => {
    const snapshots = await expectParity(checkbox, {}, [clickText("Accept"), clickText("Accept")])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click Accept", ['form change {"checked":true}', 'onCheckedChange {"checked":true}']],
      ["click Accept", ['form change {"checked":false}', 'onCheckedChange {"checked":false}']],
    ])
  })

  test("Tab focuses the hidden input and Space toggles it", async () => {
    await expectParity(checkbox, {}, [click("Fieldset"), click("Fieldset"), tab, tab, tab, press("Space"), tab])
  })

  test("hovering sets data-hover", async () => {
    await expectParity(checkbox, {}, [hoverLabel, hoverOutside, hoverLabel])
  })

  test("toggleChecked and setChecked dispatch a change event to the input", async () => {
    await expectParity(checkbox, {}, [click("Toggle"), click("Indeterminate"), click("Toggle"), clickText("Accept")])
  })

  test("defaultChecked starts checked and form reset restores it", async () => {
    await expectParity(checkbox, { defaultChecked: true }, [clickText("Accept"), click("Reset"), click("Reset")])
  })

  test("a disabled checkbox ignores clicks and hover", async () => {
    await expectParity(checkbox, { disabled: true }, [clickText("Accept", true), hoverLabel])
  })

  test("readOnly blocks clicks", async () => {
    await expectParity(checkbox, { readOnly: true }, [clickText("Accept"), click("Toggle")])
  })

  test("a disabled fieldset disables the checkbox", async () => {
    await expectParity(checkbox, {}, [click("Fieldset"), clickText("Accept", true), click("Fieldset")])
  })

  test("invalid, required, value and rtl from the locale", async () => {
    await expectParity(checkbox, { invalid: true, required: true, value: "yes", locale: "ar-SA" }, [
      clickText("Accept"),
    ])
  })
})

describe("ark controlled checkbox", () => {
  test("a parent that follows onCheckedChange", async () => {
    const snapshots = await expectParity(controlledCheckbox, { initialChecked: false, follow: true }, [
      clickText("Accept"),
      click("Indeterminate"),
      clickText("Accept"),
      click("Check"),
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["false", "false"],
      ["true", "true"],
      ["indeterminate", "indeterminate"],
      ["true", "true"],
      ["true", "true"],
    ])
  })

  test("a parent that ignores onCheckedChange keeps its value", async () => {
    const snapshots = await expectParity(controlledCheckbox, { initialChecked: true, follow: false }, [
      clickText("Accept"),
      click("Indeterminate"),
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["true", "true"],
      ["true", "true"],
      ["indeterminate", "indeterminate"],
    ])
  })
})

describe("ark checkbox group", () => {
  test("items add to and remove from the group value", async () => {
    const snapshots = await expectParity(checkboxGroup, {}, [
      clickText("Apple"),
      clickText("Cherry"),
      clickText("Apple"),
    ])
    expect(calls(snapshots).filter(([, stepCalls]) => stepCalls.length > 0)).toEqual([
      ["click Apple", ['onValueChange ["apple"]']],
      ["click Cherry", ['onValueChange ["apple","cherry"]']],
      ["click Apple", ['onValueChange ["cherry"]']],
    ])
  })

  test("maxSelectedValues disables the rest", async () => {
    await expectParity(checkboxGroup, { maxSelectedValues: 1, defaultValue: ["banana"] }, [
      clickText("Apple", true),
      clickText("Banana"),
      clickText("Apple"),
    ])
  })

  test("a disabled group ignores clicks", async () => {
    await expectParity(checkboxGroup, { disabled: true }, [clickText("Apple", true)])
  })
})
