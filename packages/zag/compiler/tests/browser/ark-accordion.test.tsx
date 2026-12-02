import { page, userEvent } from "vitest/browser"

import ArkControlledAccordion from "./fixtures/ark-accordion-controlled.tsx"
import CompiledArkControlledAccordion from "./fixtures/ark-accordion-controlled.tsx?zag=compiled"
import ArkAccordion from "./fixtures/ark-accordion.tsx"
import CompiledArkAccordion from "./fixtures/ark-accordion.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const accordion = { runtime: ArkAccordion, compiled: CompiledArkAccordion as typeof ArkAccordion }
const controlledAccordion = {
  runtime: ArkControlledAccordion,
  compiled: CompiledArkControlledAccordion as typeof ArkControlledAccordion,
}

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

const clickDisabled = (name: string): Step => ({
  name: `click disabled ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true }), { force: true }),
})

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const tab: Step = { name: "Tab", run: () => userEvent.tab() }

const shiftTab: Step = { name: "Shift+Tab", run: () => userEvent.tab({ shift: true }) }

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) =>
  new RegExp(`data-testid="${testId}">(?:\\n\\s*"([^"]*)")?`).exec(dom)?.[1] ?? ""

const values = (dom: string) => [testIdText(dom, "parent-value"), testIdText(dom, "api-value")]

describe("ark accordion", () => {
  test("the compiled variant runs Ark's useAccordion and useCollapsible through the compiler", () => {
    expect([...(globalThis.__zagCompiledModules ?? [])].sort()).toEqual([
      "dist/components/accordion/use-accordion.js",
      "dist/components/collapsible/use-collapsible.js",
    ])
  })

  test("click expands one item at a time and ignores a disabled one", async () => {
    const snapshots = await expectParity(accordion, {}, [click("A"), click("B"), click("B"), clickDisabled("C")])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click A", ['onFocusChange {"value":"a"}', 'onValueChange {"value":["a"]}']],
      ["click B", ['onFocusChange {"value":null}', 'onFocusChange {"value":"b"}', 'onValueChange {"value":["b"]}']],
      ["click B", []],
      ["click disabled C", ['onFocusChange {"value":null}']],
    ])
  })

  test("collapsible lets the expanded item close", async () => {
    await expectParity(accordion, { collapsible: true }, [click("A"), click("A"), click("D")])
  })

  test("multiple keeps several items expanded", async () => {
    await expectParity(accordion, { multiple: true }, [click("A"), click("B"), click("D"), click("B"), click("A")])
  })

  test("defaultValue starts expanded", async () => {
    await expectParity(accordion, { defaultValue: ["b"], multiple: true }, [click("D"), click("B")])
  })

  test("arrow keys move focus, skip disabled items and loop", async () => {
    await expectParity(accordion, {}, [
      click("A"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowUp"),
      press("ArrowUp"),
      press("ArrowRight"),
      press("Enter"),
    ])
  })

  test("Home and End jump to the first and last item", async () => {
    await expectParity(accordion, {}, [click("B"), press("End"), press("Home"), press("End")])
  })

  test("loopFocus false stops at the edges", async () => {
    await expectParity(accordion, { loopFocus: false }, [
      click("A"),
      press("ArrowUp"),
      press("End"),
      press("ArrowDown"),
    ])
  })

  test("horizontal orientation uses left and right arrows", async () => {
    await expectParity(accordion, { orientation: "horizontal" }, [
      click("A"),
      press("ArrowDown"),
      press("ArrowRight"),
      press("ArrowRight"),
      press("ArrowLeft"),
    ])
  })

  test("rtl from the locale flips horizontal arrows", async () => {
    const snapshots = await expectParity(accordion, { orientation: "horizontal", locale: "ar-SA" }, [
      click("A"),
      press("ArrowLeft"),
      press("ArrowRight"),
    ])
    expect(snapshots[0]?.dom).toContain('dir="rtl"')
  })

  test("lazyMount and unmountOnExit mount content only while expanded", async () => {
    await expectParity(accordion, { lazyMount: true, unmountOnExit: true, collapsible: true }, [
      click("A"),
      click("B"),
      click("B"),
    ])
  })

  test("Tab focuses and blurs triggers", async () => {
    const snapshots = await expectParity(accordion, {}, [tab, tab, press("Space"), tab, tab, shiftTab])
    expect(snapshots.map((snapshot) => testIdText(snapshot.dom, "focused-value"))).toEqual([
      "null",
      "null",
      "a",
      "a",
      "b",
      "d",
      "b",
    ])
  })

  test("a disabled root ignores clicks and keys", async () => {
    await expectParity(accordion, { disabled: true }, [clickDisabled("A"), press("ArrowDown"), clickDisabled("B")])
  })

  test("setValue keeps only the first value unless multiple", async () => {
    await expectParity(accordion, {}, [click("Set B and D")])
    await expectParity(accordion, { multiple: true }, [click("Set B and D")])
  })
})

describe("ark controlled accordion", () => {
  test("a parent that follows onValueChange", async () => {
    const snapshots = await expectParity(controlledAccordion, { initialValue: ["a"], follow: true }, [
      click("B"),
      click("B"),
      click("Set C"),
      click("Clear"),
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["a", "a"],
      ["b", "b"],
      ["", ""],
      ["c", "c"],
      ["", ""],
    ])
  })

  test("a parent that ignores onValueChange keeps its value", async () => {
    const snapshots = await expectParity(controlledAccordion, { initialValue: ["a"], follow: false, multiple: true }, [
      click("B"),
      click("A"),
      click("Set C"),
    ])
    expect(snapshots.map((snapshot) => values(snapshot.dom))).toEqual([
      ["a", "a"],
      ["a", "a"],
      ["a", "a"],
      ["c", "c"],
    ])
  })
})
