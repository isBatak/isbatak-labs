import { expectParity } from "./harness.tsx"
import ControlledTooltip from "./fixtures/ark-tooltip-controlled.tsx"
import CompiledControlledTooltip from "./fixtures/ark-tooltip-controlled.tsx?zag=compiled"
import Tooltip from "./fixtures/ark-tooltip.tsx"
import CompiledTooltip from "./fixtures/ark-tooltip.tsx?zag=compiled"
import {
  calls,
  click,
  hover,
  press,
  script,
  tab,
  testIdText,
  useFakeTimeouts,
  wait,
  withFreshStore,
} from "./tooltip-steps.tsx"

const tooltip = { runtime: withFreshStore(Tooltip), compiled: withFreshStore(CompiledTooltip as typeof Tooltip) }
const controlledTooltip = {
  runtime: withFreshStore(ControlledTooltip),
  compiled: withFreshStore(CompiledControlledTooltip as typeof ControlledTooltip),
}

const placement = (dom: string) => /data-placement="([^"]*)"/.exec(dom)?.[1]

useFakeTimeouts()

describe("ark tooltip", () => {
  test("the compiled variant runs Ark's useTooltip and usePresence through the compiler", () => {
    expect([...(globalThis.__zagCompiledModules ?? [])].sort()).toEqual([
      "dist/components/presence/use-presence.js",
      "dist/components/tooltip/use-tooltip.js",
    ])
  })

  test("hovering opens after the open delay and leaving closes after the close delay", async () => {
    const snapshots = await expectParity(
      tooltip,
      {},
      script(hover("First"), wait(399), wait(1), hover("Outside"), wait(149), wait(1)),
    )
    expect(calls(snapshots)).toEqual([
      ["mount", []],
      ["hover Outside", []],
      ["hover First", []],
      ["wait 399ms", []],
      ["wait 1ms", ['First onOpenChange {"open":true}']],
      ["hover Outside", []],
      ["wait 149ms", []],
      ["wait 1ms", ['First onOpenChange {"open":false}']],
      ["hover Outside", []],
    ])
    expect(testIdText(snapshots[3]?.dom ?? "", "tooltip-a-open")).toBe("false")
    expect(testIdText(snapshots[4]?.dom ?? "", "tooltip-a-open")).toBe("true")
    expect(snapshots[4]?.dom).toContain('role="tooltip"')
  })

  test("custom open and close delays", async () => {
    await expectParity(
      tooltip,
      { openDelay: 100, closeDelay: 50 },
      script(hover("First"), wait(99), wait(1), hover("Outside"), wait(49), wait(1)),
    )
  })

  test("leaving before the open delay cancels the opening", async () => {
    const snapshots = await expectParity(tooltip, {}, script(hover("First"), wait(200), hover("Outside"), wait(400)))
    expect(calls(snapshots).slice(2, 6)).toEqual([
      ["hover First", []],
      ["wait 200ms", []],
      ["hover Outside", ['First onOpenChange {"open":false}']],
      ["wait 400ms", []],
    ])
    expect(snapshots.every((snapshot) => testIdText(snapshot.dom, "tooltip-a-open") === "false")).toBe(true)
  })

  test("coming back within the close delay keeps it open", async () => {
    const snapshots = await expectParity(
      tooltip,
      {},
      script(hover("First"), wait(400), hover("Outside"), wait(100), hover("First"), wait(400)),
    )
    expect(testIdText(snapshots[7]?.dom ?? "", "tooltip-a-open")).toBe("true")
  })

  test("only one tooltip is open at a time and the next one opens instantly", async () => {
    const snapshots = await expectParity(
      tooltip,
      {},
      script(hover("First"), wait(400), hover("Second"), wait(150), hover("First"), wait(150)),
    )
    expect(calls(snapshots).slice(3, 8)).toEqual([
      ["wait 400ms", ['First onOpenChange {"open":true}']],
      ["hover Second", ['Second onOpenChange {"open":true}', 'First onOpenChange {"open":false}']],
      ["wait 150ms", []],
      ["hover First", ['First onOpenChange {"open":true}', 'Second onOpenChange {"open":false}']],
      ["wait 150ms", []],
    ])
    const dom = snapshots[4]?.dom ?? ""
    expect(testIdText(dom, "tooltip-a-open")).toBe("false")
    expect(testIdText(dom, "tooltip-b-open")).toBe("true")
    expect(dom).toContain("data-instant")
  })

  test("keyboard focus opens without delay and blur closes", async () => {
    const snapshots = await expectParity(tooltip, {}, script(tab, tab, tab, tab))
    expect(calls(snapshots).slice(1, 6)).toEqual([
      ["hover Outside", []],
      ["Tab", []],
      ["Tab", ['First onOpenChange {"open":true}']],
      ["Tab", ['First onOpenChange {"open":false}', 'Second onOpenChange {"open":true}']],
      ["Tab", ['Second onOpenChange {"open":false}']],
    ])
  })

  test("Escape closes an open tooltip", async () => {
    const snapshots = await expectParity(tooltip, {}, script(hover("First"), wait(400), press("Escape")))
    expect(snapshots[4]?.calls).toEqual(['First onOpenChange {"open":false}'])
  })

  test("closeOnEscape false keeps it open", async () => {
    await expectParity(tooltip, { closeOnEscape: false }, script(hover("First"), wait(400), press("Escape")))
  })

  test("pressing the trigger closes it", async () => {
    await expectParity(tooltip, {}, script(hover("First"), wait(400), click("First"), wait(400)))
  })

  test("closeOnClick false keeps it open when the trigger is pressed", async () => {
    await expectParity(tooltip, { closeOnClick: false }, script(hover("First"), wait(400), click("First")))
  })

  test("disabled never opens", async () => {
    const snapshots = await expectParity(tooltip, { disabled: true }, script(hover("First"), wait(400), tab, tab))
    expect(snapshots.flatMap((snapshot) => snapshot.calls)).toEqual([])
  })

  test("interactive content stays open while the pointer travels to it", async () => {
    await expectParity(tooltip, { interactive: true }, script(hover("First"), wait(400), hover("Second"), wait(150)))
  })

  test("placement attributes follow the positioning option", async () => {
    for (const option of ["top", "bottom-start", "bottom"] as const) {
      const snapshots = await expectParity(
        tooltip,
        { positioning: { placement: option } },
        script(hover("First"), wait(400)),
      )
      expect(placement(snapshots[3]?.dom ?? "")).toBe(option)
    }
  })

  test("a right-to-left locale", async () => {
    const snapshots = await expectParity(tooltip, { locale: "ar-SA" }, script(hover("First"), wait(400)))
    expect(snapshots[3]?.dom).toContain('dir="rtl"')
  })

  test("lazyMount and unmountOnExit mount the content only while open", async () => {
    const snapshots = await expectParity(
      tooltip,
      { lazyMount: true, unmountOnExit: true },
      script(hover("First"), wait(400), hover("Outside"), wait(150)),
    )
    expect(snapshots[2]?.dom).not.toContain('data-tooltip-content="tooltip-a"')
    expect(snapshots[3]?.dom).toContain('data-tooltip-content="tooltip-a"')
    expect(snapshots[5]?.dom).not.toContain('data-tooltip-content="tooltip-a"')
  })
})

describe("controlled ark tooltip", () => {
  test("a controlled open follows the parent", async () => {
    const snapshots = await expectParity(
      controlledTooltip,
      { initialOpen: false, follow: true },
      script(hover("Trigger"), wait(400), hover("Outside"), wait(150), click("Parent toggle"), click("Parent toggle")),
    )
    expect(snapshots[3]?.calls[0]).toBe('onOpenChange {"open":true}')
    expect(
      snapshots
        .slice(6, 8)
        .map((snapshot) => [testIdText(snapshot.dom, "parent-open"), testIdText(snapshot.dom, "api-open")]),
    ).toEqual([
      ["true", "true"],
      ["false", "false"],
    ])
  })

  test("a controlled open the parent ignores stays put", async () => {
    const snapshots = await expectParity(
      controlledTooltip,
      { initialOpen: false, follow: false },
      script(hover("Trigger"), wait(400), press("Escape")),
    )
    expect(testIdText(snapshots[3]?.dom ?? "", "api-open")).toBe("false")
  })

  test("starting open", async () => {
    await expectParity(controlledTooltip, { initialOpen: true, follow: true }, script(press("Escape")))
  })
})
