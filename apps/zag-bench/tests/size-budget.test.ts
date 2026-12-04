import { mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { build } from "vite"

import { measureBundle } from "../bench/bundle-size.ts"
import {
  compareToBudget,
  describeOutcome,
  measuredGap,
  readSizeBudget,
  recordSizeBudget,
  type SizeBudget,
} from "../bench/size-budget.ts"
import type { Variant } from "../src/variants.ts"

const root = fileURLToPath(new URL("..", import.meta.url))

let dir = ""

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "zag-bench-budget-"))
})

afterEach(async () => {
  vi.unstubAllEnvs()
  await rm(dir, { recursive: true, force: true })
})

const gap = (zagRcGzipBytes: number, rcGzipBytes: number): SizeBudget => ({
  zagRcVsRcGzipBytes: zagRcGzipBytes - rcGzipBytes,
  zagRcGzipBytes,
  rcGzipBytes,
})

test("keeps the zag-rc vs rc gzip gap within the recorded budget", async () => {
  vi.stubEnv("NODE_ENV", "production")
  const variants: Variant[] = ["rc", "zag-rc"]
  const bundles = []
  for (const variant of variants) {
    await build({ root, mode: variant, logLevel: "silent", build: { outDir: join(dir, variant) } })
    bundles.push({ variant, size: await measureBundle(join(dir, variant)) })
  }
  const measured = measuredGap(bundles)
  if (!measured) throw new Error("rc and zag-rc were both built")
  const outcome = compareToBudget(measured, await readSizeBudget())
  expect(outcome.over, describeOutcome(outcome)).toBe(false)
}, 240_000)

test("records a smaller gap and leaves the budget alone when the gap grows", async () => {
  const path = join(dir, "size-budget.json")
  await writeFile(path, `${JSON.stringify(gap(150, 100))}\n`)

  expect(await recordSizeBudget(gap(140, 100), path)).toMatchObject({ over: false })
  expect(await readSizeBudget(path)).toEqual(gap(140, 100))

  expect(await recordSizeBudget(gap(140, 100), path)).toMatchObject({ over: false })

  const grown = await recordSizeBudget(gap(150, 100), path)
  expect(grown.over).toBe(true)
  expect(describeOutcome(grown)).toContain("raising it is the user's decision")
  expect(await readSizeBudget(path)).toEqual(gap(140, 100))
})

test("measures the gap only when both rc and zag-rc were built", () => {
  const size = (gzipBytes: number) => ({
    files: [],
    js: { bytes: 0, gzipBytes },
    css: { bytes: 0, gzipBytes: 0 },
    total: { bytes: 0, gzipBytes },
  })
  expect(measuredGap([{ variant: "rc", size: size(100) }])).toBeUndefined()
  expect(
    measuredGap([
      { variant: "runtime", size: size(90) },
      { variant: "rc", size: size(100) },
      { variant: "zag-rc", size: size(130) },
    ]),
  ).toEqual(gap(130, 100))
})
