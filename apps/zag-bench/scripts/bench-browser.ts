import { mkdir, writeFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

import { runBrowserBench, type Sample } from "../bench/browser.ts"
import { isFixtureName, type FixtureName } from "../src/fixtures/names.ts"
import { isVariant, type Variant } from "../src/variants.ts"

const { values } = parseArgs({
  options: {
    iterations: { type: "string", default: "10" },
    count: { type: "string", default: "20" },
    rounds: { type: "string", default: "10" },
    variant: { type: "string", multiple: true },
    fixture: { type: "string", multiple: true },
    out: { type: "string", default: "results/browser.json" },
  },
})

const positiveInteger = (name: string, value: string) => {
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1) throw new Error(`--${name} must be a positive integer, got "${value}"`)
  return number
}

const checked = <T extends string>(name: string, list: string[] | undefined, is: (value: string) => value is T) =>
  list?.map((value) => {
    if (!is(value)) throw new Error(`Unknown --${name} "${value}"`)
    return value
  })

const variants: Variant[] | undefined = checked("variant", values.variant, isVariant)
const fixtures: FixtureName[] | undefined = checked("fixture", values.fixture, isFixtureName)

const result = await runBrowserBench({
  iterations: positiveInteger("iterations", values.iterations),
  count: positiveInteger("count", values.count),
  rounds: positiveInteger("rounds", values.rounds),
  variants,
  fixtures,
  onSample: (sample: Sample) =>
    console.log(
      `${sample.fixture} ${sample.phase} ${sample.variant} #${sample.iteration}: ` +
        `scripting ${sample.scriptingMs.toFixed(1)}ms, commits ${sample.commitCount} in ${sample.commitMs.toFixed(1)}ms`,
    ),
})

const out = resolve(fileURLToPath(new URL("..", import.meta.url)), values.out)
await mkdir(dirname(out), { recursive: true })
await writeFile(out, `${JSON.stringify(result, null, 2)}\n`)
console.log(`Wrote ${values.out}`)
