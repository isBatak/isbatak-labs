import { page, userEvent } from "vitest/browser"

import ArkPairedPresence from "./fixtures/ark-paired-presence.tsx"
import CompiledArkPairedPresence from "./fixtures/ark-paired-presence.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const fixture = {
  runtime: ArkPairedPresence,
  compiled: CompiledArkPairedPresence as typeof ArkPairedPresence,
}

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name })),
})

const checkbox: Step = { name: "click checkbox", run: () => userEvent.click(page.getByText("Accept")) }

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

describe("ark parts that read presence or omit props, paired with their Root", () => {
  test("the compiled variant inlines the triggers, positioner and indicators", () => {
    expect([...(globalThis.__zagHookModules ?? [])].sort()).toEqual([
      "zag:hook/checkbox.js",
      "zag:hook/popover.js",
      "zag:hook/presence.js",
      "zag:hook/splitPartProps.js",
      "zag:hook/unmountedProps.js",
      "zag:hook/useCheckboxRoot.js",
      "zag:hook/usePopoverRoot.js",
    ])
  })

  test("checkbox indicators follow checked, indeterminate and a dynamic indeterminate prop", async () => {
    await expectParity(fixture, {}, [
      checkbox,
      click("Mixed"),
      click("Indeterminate"),
      click("Mixed"),
      checkbox,
      click("Mixed"),
      checkbox,
    ])
  })

  test("the triggers open and close the popover and the positioner stays mounted", async () => {
    await expectParity(fixture, {}, [click("Open"), click("close"), click("Second"), press("Escape")])
  })

  test("lazyMount and unmountOnExit drop the positioner and aria-controls while unmounted", async () => {
    const snapshots = await expectParity(fixture, { lazyMount: true, unmountOnExit: true }, [
      click("Open"),
      click("Outside"),
      click("Second"),
      click("close"),
    ])
    expect(snapshots[0]?.dom).not.toContain("aria-controls")
    expect(snapshots[1]?.dom).toContain("aria-controls")
  })

  test("lazyMount alone keeps the positioner once it was mounted", async () => {
    await expectParity(fixture, { lazyMount: true, second: "next" }, [
      click("Second"),
      click("Second"),
      click("Open"),
      click("Outside"),
    ])
  })
})
