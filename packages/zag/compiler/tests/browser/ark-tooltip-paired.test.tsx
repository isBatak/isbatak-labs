import ArkPairedTooltip from "./fixtures/ark-tooltip-paired.tsx"
import CompiledArkPairedTooltip from "./fixtures/ark-tooltip-paired.tsx?zag=compiled"
import { expectParity } from "./harness.tsx"
import { hover, script, tab, press, useFakeTimeouts, wait, withFreshStore } from "./tooltip-steps.tsx"

const tooltip = {
  runtime: withFreshStore(ArkPairedTooltip),
  compiled: withFreshStore(CompiledArkPairedTooltip as typeof ArkPairedTooltip),
}

useFakeTimeouts()

describe("ark tooltip with its positioner paired to the Root", () => {
  test("the compiled variant inlines the trigger and the positioner", () => {
    expect([...(globalThis.__zagHookModules ?? [])].sort()).toEqual([
      "zag:hook/presence.js",
      "zag:hook/tooltip.js",
      "zag:hook/useTooltipRoot.js",
    ])
  })

  test("hover opens after the delay and leaving closes it", async () => {
    await expectParity(tooltip, {}, script(hover("First"), wait(400), hover("Outside"), wait(150)))
  })

  test("lazyMount and unmountOnExit unmount the positioner while closed", async () => {
    const snapshots = await expectParity(
      tooltip,
      { lazyMount: true, unmountOnExit: true },
      script(hover("First"), wait(400), hover("Outside"), wait(150), tab, press("Escape")),
    )
    expect(snapshots[0]?.dom).not.toContain("First tip")
  })
})
