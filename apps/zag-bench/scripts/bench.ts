import { spawnSync } from "node:child_process"
import { mkdir, rm, writeFile } from "node:fs/promises"
import { arch, cpus, platform, release } from "node:os"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

import { runBrowserBench, type BrowserBenchResult } from "../bench/browser.ts"
import { buildVariants, defaultOutDir } from "../bench/build.ts"
import { measureBundle } from "../bench/bundle-size.ts"
import { browserOptions, checked, positiveInteger } from "../bench/cli.ts"
import {
  compareToBudget,
  describeOutcome,
  measuredGap,
  readSizeBudget,
  recordSizeBudget,
} from "../bench/size-budget.ts"
import { buildReport, readMicroResults, renderReport, type MicroResult } from "../bench/report.ts"
import { isFixtureName, type FixtureName } from "../src/fixtures/names.ts"
import { isVariant, variants as allVariants, type Variant } from "../src/variants.ts"

const { values } = parseArgs({
  options: {
    ...browserOptions,
    out: { type: "string", default: "results" },
    "skip-build": { type: "boolean", default: false },
    "skip-browser": { type: "boolean", default: false },
    "skip-micro": { type: "boolean", default: false },
  },
})

const root = fileURLToPath(new URL("..", import.meta.url))
const variants: Variant[] = checked("variant", values.variant, isVariant) ?? [...allVariants]
const fixtures: FixtureName[] | undefined = checked("fixture", values.fixture, isFixtureName)
const outDir = resolve(root, values.out)
const options = {
  iterations: positiveInteger("iterations", values.iterations),
  count: positiveInteger("count", values.count),
  rounds: positiveInteger("rounds", values.rounds),
}

if (!values["skip-build"]) await buildVariants(variants)

const bundles = await Promise.all(
  variants.map(async (variant) => ({ variant, size: await measureBundle(resolve(root, defaultOutDir(variant))) })),
)
for (const { variant, size } of bundles) {
  console.log(`${variant}: ${(size.total.gzipBytes / 1024).toFixed(1)} kB gzip`)
}

const gap = measuredGap(bundles)
const budget =
  gap && (values["skip-build"] ? compareToBudget(gap, await readSizeBudget()) : await recordSizeBudget(gap))
if (budget) console.log(describeOutcome(budget))

let browser: BrowserBenchResult | undefined
if (!values["skip-browser"]) {
  browser = await runBrowserBench({
    ...options,
    variants,
    fixtures,
    onSample: (sample) =>
      console.log(
        `${sample.fixture} ${sample.phase} ${sample.variant} #${sample.iteration}: ` +
          `scripting ${sample.scriptingMs.toFixed(1)}ms`,
      ),
  })
}

let micro: MicroResult[] | undefined
if (!values["skip-micro"]) {
  const microDir = resolve(root, "results/micro")
  await rm(microDir, { recursive: true, force: true })
  const run = spawnSync("pnpm", ["run", "bench:micro"], { cwd: root, stdio: "inherit" })
  if (run.status !== 0) throw new Error(`pnpm bench:micro exited with ${run.status}`)
  micro = await readMicroResults(microDir)
}

const report = buildReport({
  createdAt: new Date().toISOString(),
  environment: {
    node: process.version,
    os: `${platform()} ${release()} ${arch()}`,
    cpu: cpus()[0]?.model ?? "unknown",
  },
  bundles,
  browser,
  micro,
})

await mkdir(outDir, { recursive: true })
await writeFile(
  resolve(outDir, "bench.json"),
  `${JSON.stringify({ report, samples: browser?.samples ?? [] }, null, 2)}\n`,
)
await writeFile(resolve(outDir, "report.html"), renderReport(report))
console.log(`Wrote ${resolve(outDir, "bench.json")} and ${resolve(outDir, "report.html")}`)
if (budget?.over) {
  console.error(describeOutcome(budget))
  process.exitCode = 1
}
