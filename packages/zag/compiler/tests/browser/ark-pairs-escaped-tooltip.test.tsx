import ArkPairsEscaped from "./fixtures/ark-pairs-escaped.tsx"
import CompiledArkPairsEscaped from "./fixtures/ark-pairs-escaped.tsx?zag=compiled"
import { expectParity } from "./harness.tsx"
import { hover, script, useFakeTimeouts, wait, withFreshStore } from "./tooltip-steps.tsx"

const escaped = {
  runtime: withFreshStore(ArkPairsEscaped),
  compiled: withFreshStore(CompiledArkPairsEscaped as typeof ArkPairsEscaped),
}

useFakeTimeouts()

describe("ark tooltip whose context user code reads through useTooltipContext", () => {
  test("opens after the delay and closes on leave, with the reader following", async () => {
    await expectParity(escaped, { pair: "tooltip" }, script(hover("Escaped"), wait(400), hover("Outside"), wait(150)))
  })
})
