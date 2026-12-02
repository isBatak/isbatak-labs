import { page, userEvent } from "vitest/browser"

import ControlledDialog from "./fixtures/dialog-controlled.tsx"
import CompiledControlledDialog from "./fixtures/dialog-controlled.tsx?zag=compiled"
import Dialog from "./fixtures/dialog.tsx"
import CompiledDialog from "./fixtures/dialog.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const dialog = { runtime: Dialog, compiled: CompiledDialog as typeof Dialog }
const controlledDialog = {
  runtime: ControlledDialog,
  compiled: CompiledControlledDialog as typeof ControlledDialog,
}

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

const forceClick = (name: string): Step => ({
  name: `force click ${name}`,
  run: () => userEvent.click(page.getByText(name, { exact: true }), { force: true }),
})

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const tab: Step = { name: "Tab", run: () => userEvent.tab() }

const shiftTab: Step = { name: "Shift+Tab", run: () => userEvent.tab({ shift: true }) }

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) =>
  new RegExp(`data-testid="${testId}">\\n\\s*"([^"]*)"`).exec(dom)?.[1]

describe("dialog", () => {
  test("the trigger opens it, focusing the first tabbable, and the close trigger returns focus", async () => {
    const snapshots = await expectParity(dialog, {}, [click("Open"), click("close")])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click Open", ['onOpenChange {"open":true}']],
      ["click close", ['onOpenChange {"open":false}']],
    ])
    expect(snapshots[1]?.focus).toContain("input")
    expect(snapshots[2]?.focus).toMatch(/ > button#dialog:trigger:1$/)
  })

  test("a modal dialog locks scroll, hides the outside and sets aria-modal", async () => {
    const snapshots = await expectParity(dialog, {}, [click("Open"), press("Escape")])
    expect(snapshots[1]?.dom).toContain("data-scroll-lock")
    expect(snapshots[1]?.dom).toContain('aria-modal="true"')
    expect(snapshots[1]?.dom).toContain('aria-hidden="true"')
    expect(snapshots[2]?.dom).not.toContain("data-scroll-lock")
  })

  test("Escape closes and returns focus to the trigger", async () => {
    const snapshots = await expectParity(dialog, {}, [click("Open"), press("Escape")])
    expect(calls(snapshots)[2]).toEqual(["Escape", ['onEscapeKeyDown "Escape"', 'onOpenChange {"open":false}']])
    expect(snapshots[2]?.focus).toMatch(/ > button#dialog:trigger:1$/)
  })

  test("closeOnEscape false keeps it open", async () => {
    await expectParity(dialog, { closeOnEscape: false }, [click("Open"), press("Escape")])
  })

  test("focus is trapped inside the content", async () => {
    await expectParity(dialog, {}, [click("Open"), tab, tab, tab, shiftTab, shiftTab, shiftTab])
  })

  test("a pointer down outside a modal dialog closes it", async () => {
    const snapshots = await expectParity(dialog, {}, [click("Open"), forceClick("Outside")])
    expect(testIdText(snapshots[2]?.dom ?? "", "api-open")).toBe("false")
  })

  test("closeOnInteractOutside false keeps a modal dialog open", async () => {
    await expectParity(dialog, { closeOnInteractOutside: false }, [click("Open"), forceClick("Outside")])
  })

  test("a non-modal dialog neither traps focus nor locks scroll", async () => {
    const snapshots = await expectParity(dialog, { modal: false }, [click("Open"), tab, tab, tab, click("Outside")])
    expect(snapshots[1]?.dom).not.toContain("data-scroll-lock")
  })

  test("a non-modal dialog with closeOnInteractOutside closes on an outside click", async () => {
    await expectParity(dialog, { modal: false, closeOnInteractOutside: true }, [click("Open"), click("Outside")])
  })

  test("trapFocus and preventScroll can be turned off on a modal dialog", async () => {
    await expectParity(dialog, { trapFocus: false, preventScroll: false }, [click("Open"), tab, tab, press("Escape")])
  })

  test("restoreFocus false leaves focus where it was", async () => {
    await expectParity(dialog, { restoreFocus: false }, [click("Open"), press("Escape")])
  })

  test("initialFocusEl and finalFocusEl pick the focus targets", async () => {
    const snapshots = await expectParity(
      dialog,
      {
        initialFocusEl: () => document.querySelector<HTMLElement>("[data-dialog-close-trigger]"),
        finalFocusEl: () => document.querySelector<HTMLElement>("button[type=button]"),
      },
      [click("Open"), press("Escape")],
    )
    expect(snapshots[1]?.focus).toContain("button")
    expect(snapshots[2]?.focus).toMatch(/ > button:0$/)
  })

  test("an alertdialog focuses the close trigger and ignores outside clicks", async () => {
    await expectParity(dialog, { role: "alertdialog" }, [click("Open"), forceClick("Outside"), press("Escape")])
  })

  test("aria-label replaces aria-labelledby", async () => {
    await expectParity(dialog, { "aria-label": "Settings" }, [click("Open")])
  })

  test("api.setOpen opens it", async () => {
    await expectParity(dialog, {}, [click("Set open"), press("Escape")])
  })

  test("a portalled dialog renders and dismisses the same way", async () => {
    await expectParity(dialog, { portalled: true }, [click("Open"), tab, press("Escape")])
  })

  test("defaultOpen starts open", async () => {
    await expectParity(dialog, { defaultOpen: true }, [press("Escape")])
  })

  test("a right-to-left dir", async () => {
    await expectParity(dialog, { dir: "rtl" }, [click("Open")])
  })

  test("a nested dialog stacks layers and Escape closes the top one first", async () => {
    const snapshots = await expectParity(dialog, { nested: true }, [
      click("Open"),
      click("Open nested"),
      press("Escape"),
      press("Escape"),
    ])
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["click Open", ['onOpenChange {"open":true}']],
      ["click Open nested", ['nested onOpenChange {"open":true}']],
      ["Escape", ['nested onOpenChange {"open":false}']],
      ["Escape", ['onEscapeKeyDown "Escape"', 'onOpenChange {"open":false}']],
    ])
    expect(snapshots[2]?.dom).toContain("data-has-nested")
  })

  test("multiple triggers switch the trigger value and return focus to the active trigger", async () => {
    const snapshots = await expectParity(dialog, { multipleTriggers: true, modal: false }, [
      click("Open b"),
      click("Open a"),
      click("close"),
      click("Open b"),
      click("Open b"),
    ])
    expect(snapshots.map((snapshot) => testIdText(snapshot.dom, "trigger-value"))).toEqual([
      "null",
      "b",
      "a",
      "a",
      "b",
      "b",
    ])
  })

  test("a controlled triggerValue", async () => {
    await expectParity(dialog, { multipleTriggers: true, triggerValue: "a" }, [click("Open b"), press("Escape")])
  })
})

describe("controlled dialog", () => {
  test("a controlled open follows the parent", async () => {
    const snapshots = await expectParity(controlledDialog, { initialOpen: false, follow: true }, [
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
    const snapshots = await expectParity(controlledDialog, { initialOpen: false, follow: false }, [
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
