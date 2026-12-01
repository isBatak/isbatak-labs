import { page, userEvent } from "vitest/browser"

import ControlledPopover from "./fixtures/popover-controlled.tsx"
import CompiledControlledPopover from "./fixtures/popover-controlled.tsx?zag=compiled"
import Popover from "./fixtures/popover.tsx"
import CompiledPopover from "./fixtures/popover.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const popover = { runtime: Popover, compiled: CompiledPopover as typeof Popover }
const controlledPopover = {
  runtime: ControlledPopover,
  compiled: CompiledControlledPopover as typeof ControlledPopover,
}

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name })),
})

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const tab: Step = { name: "Tab", run: () => userEvent.tab() }

const shiftTab: Step = { name: "Shift+Tab", run: () => userEvent.tab({ shift: true }) }

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) =>
  new RegExp(`data-testid="${testId}">\\n\\s*"([^"]*)"`).exec(dom)?.[1]

const placement = (dom: string) => /data-placement="([^"]*)"/.exec(dom)?.[1]

describe("popover", () => {
  test("the trigger opens and closes, focusing the content and returning focus", async () => {
    const snapshots = await expectParity(popover, {}, [click("Open"), click("Open")])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click Open", ['onOpenChange {"open":true}']],
      ["click Open", ['onOpenChange {"open":false}']],
    ])
    expect(snapshots[1]?.focus).toContain("input")
    expect(snapshots[2]?.focus).toMatch(/ > button:1$/)
  })

  test("Escape closes and returns focus to the trigger", async () => {
    const snapshots = await expectParity(popover, {}, [click("Open"), press("Escape")])
    expect(calls(snapshots)[2]).toEqual(["Escape", ['onEscapeKeyDown "Escape"', 'onOpenChange {"open":false}']])
    expect(snapshots[2]?.focus).toMatch(/ > button:1$/)
  })

  test("closeOnEscape false keeps it open", async () => {
    await expectParity(popover, { closeOnEscape: false }, [click("Open"), press("Escape")])
  })

  test("an outside click closes it", async () => {
    const snapshots = await expectParity(popover, {}, [click("Open"), click("Outside")])
    expect(testIdText(snapshots[2]?.dom ?? "", "api-open")).toBe("false")
    expect(snapshots[2]?.calls).toContain('onOpenChange {"open":false}')
  })

  test("closeOnInteractOutside false keeps it open on an outside click", async () => {
    await expectParity(popover, { closeOnInteractOutside: false }, [click("Open"), click("Outside")])
  })

  test("the close trigger closes it", async () => {
    await expectParity(popover, {}, [click("Open"), click("close")])
  })

  test("tabbing out of the content closes it", async () => {
    await expectParity(popover, {}, [click("Open"), tab, tab, tab, shiftTab])
  })

  test("autoFocus false focuses the content instead of its first tabbable", async () => {
    await expectParity(popover, { autoFocus: false }, [click("Open"), press("Escape")])
  })

  test("initialFocusEl and finalFocusEl pick the focus targets", async () => {
    const snapshots = await expectParity(
      popover,
      {
        initialFocusEl: () => document.querySelector<HTMLElement>("[data-popover-close-trigger]"),
        finalFocusEl: () => document.querySelector<HTMLElement>("button[type=button]"),
      },
      [click("Open"), press("Escape")],
    )
    expect(snapshots[1]?.focus).toMatch(/ > button:3$/)
    expect(snapshots[2]?.focus).toMatch(/ > button:0$/)
  })

  test("modal traps focus, hides the outside and closes on Escape", async () => {
    const snapshots = await expectParity(popover, { modal: true }, [click("Open"), tab, tab, tab, press("Escape")])
    expect(snapshots[1]?.dom).toContain('aria-modal="true"')
  })

  test("placement attributes follow the positioning option", async () => {
    for (const option of ["top", "top-end", "bottom"] as const) {
      const snapshots = await expectParity(popover, { positioning: { placement: option } }, [click("Open")])
      expect(placement(snapshots[1]?.dom ?? "")).toBe(option)
    }
  })

  test("positioning with gutter, offset and sameWidth", async () => {
    await expectParity(popover, { positioning: { placement: "bottom", gutter: 16, sameWidth: true } }, [click("Open")])
  })

  test("a portalled popover renders and dismisses the same way", async () => {
    const snapshots = await expectParity(popover, { portalled: true }, [click("Open"), click("Outside")])
    expect(snapshots[1]?.dom).toMatch(/^<div[^>]*data-popover-positioner=/m)
  })

  test("defaultOpen starts open", async () => {
    await expectParity(popover, { defaultOpen: true }, [press("Escape")])
  })

  test("a right-to-left dir", async () => {
    await expectParity(popover, { dir: "rtl", positioning: { placement: "right" } }, [click("Open")])
  })
})

describe("controlled popover", () => {
  test("a controlled open follows the parent", async () => {
    const snapshots = await expectParity(controlledPopover, { initialOpen: false, follow: true }, [
      click("Open"),
      click("close"),
      click("Parent toggle"),
      press("Escape"),
    ])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click Open", ['onOpenChange {"open":true}']],
      ["click close", ['onOpenChange {"open":false}']],
      ["click Parent toggle", []],
      ["Escape", ['onOpenChange {"open":false}']],
    ])
  })

  test("a controlled open the parent ignores stays put", async () => {
    const snapshots = await expectParity(controlledPopover, { initialOpen: false, follow: false }, [
      click("Open"),
      click("Parent toggle"),
      click("close"),
    ])
    expect(snapshots.map((snapshot) => testIdText(snapshot.dom, "api-open"))).toEqual([
      "false",
      "false",
      "true",
      "true",
    ])
  })
})
