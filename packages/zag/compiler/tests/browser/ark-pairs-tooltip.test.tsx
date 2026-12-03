import ArkPairs from "./fixtures/ark-pairs.tsx"
import CompiledArkPairs from "./fixtures/ark-pairs.tsx?zag=compiled"
import { expectParity } from "./harness.tsx"
import { hover, press, script, tab, useFakeTimeouts, wait, withFreshStore } from "./tooltip-steps.tsx"

const pairs = { runtime: withFreshStore(ArkPairs), compiled: withFreshStore(CompiledArkPairs as typeof ArkPairs) }

useFakeTimeouts()

describe("ark tooltip Root/Part pairs", () => {
  test("hooked, paired, split across components and escaped through a context render prop", async () => {
    await expectParity(
      pairs,
      { pair: "tooltip" },
      script(
        hover("Hooked"),
        wait(400),
        hover("Paired"),
        wait(400),
        hover("Split"),
        wait(150),
        hover("Escaped"),
        wait(400),
        hover("Outside"),
        wait(150),
        tab,
        press("Escape"),
      ),
    )
  })
})
