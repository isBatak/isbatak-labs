import { page, userEvent } from "vitest/browser"

import ArkControlledDialog from "./fixtures/ark-dialog-controlled.tsx"
import CompiledArkControlledDialog from "./fixtures/ark-dialog-controlled.tsx?zag=compiled"
import ArkDialog from "./fixtures/ark-dialog.tsx"
import CompiledArkDialog from "./fixtures/ark-dialog.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const dialog = { runtime: ArkDialog, compiled: CompiledArkDialog as typeof ArkDialog }
const controlledDialog = {
  runtime: ArkControlledDialog,
  compiled: CompiledArkControlledDialog as typeof ArkControlledDialog,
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

describe("ark dialog", () => {
  test("the compiled variant runs Ark's useDialog and usePresence through the compiler", () => {
    expect([...(globalThis.__zagCompiledModules ?? [])].sort()).toEqual([
      "dist/components/dialog/use-dialog.js",
      "dist/components/presence/use-presence.js",
    ])
  })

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

  test("a non-modal dialog neither traps focus nor locks scroll", async () => {
    const snapshots = await expectParity(dialog, { modal: false }, [click("Open"), tab, tab, tab, click("Outside")])
    expect(snapshots[1]?.dom).not.toContain("data-scroll-lock")
  })

  test("an alertdialog focuses the close trigger and ignores outside clicks", async () => {
    await expectParity(dialog, { role: "alertdialog" }, [click("Open"), forceClick("Outside"), press("Escape")])
  })

  test("a portalled dialog renders and dismisses the same way", async () => {
    await expectParity(dialog, { portalled: true }, [click("Open"), tab, press("Escape")])
  })

  test("lazyMount renders the content only once it opens, and unmountOnExit removes it", async () => {
    const snapshots = await expectParity(dialog, { lazyMount: true, unmountOnExit: true }, [
      click("Open"),
      press("Escape"),
    ])
    expect(snapshots[0]?.dom).not.toContain("Description")
    expect(snapshots[1]?.dom).toContain("Description")
    expect(snapshots[2]?.dom).not.toContain("Description")
  })

  test("defaultOpen starts open", async () => {
    await expectParity(dialog, { defaultOpen: true }, [press("Escape")])
  })

  test("a right-to-left locale from LocaleProvider", async () => {
    const snapshots = await expectParity(dialog, { locale: "ar-SA" }, [click("Open")])
    expect(snapshots[1]?.dom).toContain('dir="rtl"')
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
})

describe("controlled ark dialog", () => {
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

  test("a controlled open the parent ignores stays put, and Dialog.Context sees it", async () => {
    const snapshots = await expectParity(controlledDialog, { initialOpen: false, follow: false }, [
      click("Open"),
      click("Parent toggle"),
      click("close"),
    ])
    expect(
      snapshots.map((snapshot) => [testIdText(snapshot.dom, "parent-open"), testIdText(snapshot.dom, "api-open")]),
    ).toEqual([
      ["false", "false"],
      ["false", "false"],
      ["true", "true"],
      ["true", "true"],
    ])
  })
})
