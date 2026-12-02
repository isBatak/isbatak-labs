import { mkdir, writeFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

import { runBrowserBench, type Sample } from "../bench/browser.ts"
import { browserOptions, checked, positiveInteger } from "../bench/cli.ts"
import { isFixtureName, type FixtureName } from "../src/fixtures/names.ts"
import { isVariant, type Variant } from "../src/variants.ts"

const { values } = parseArgs({
  options: { ...browserOptions, out: { type: "string", default: "results/browser.json" } },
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
