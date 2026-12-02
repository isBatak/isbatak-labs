import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { gunzipSync, gzipSync } from "node:zlib"

import type { BrowserBenchResult, Sample } from "../bench/browser.ts"
import { gzipSize, measureBundle } from "../bench/bundle-size.ts"
import { buildReport, readMicroResults, renderReport, summarizeBrowser, type TinybenchStats } from "../bench/report.ts"
import { summarize } from "../bench/stats.ts"

let dir = ""

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "zag-bench-report-"))
})

afterEach(async () => {
  await rm(dir, { recursive: true, force: true })
})

describe("summarize", () => {
  test("gives median, p95, mean and a median confidence interval inside the range", () => {
    const values = Array.from({ length: 100 }, (_, index) => 100 - index)
    const summary = summarize(values)
    expect(summary).toMatchObject({ n: 100, min: 1, max: 100, mean: 50.5, median: 50.5 })
    expect(summary.p95).toBeCloseTo(95.05)
    expect(summary.ci95.low).toBe(40)
    expect(summary.ci95.high).toBe(61)
  })

  test("widens the interval to the whole range for tiny samples", () => {
    expect(summarize([3, 1, 2])).toMatchObject({ median: 2, ci95: { low: 1, high: 3 } })
    expect(summarize([7])).toMatchObject({ median: 7, p95: 7, ci95: { low: 7, high: 7 } })
  })

  test("rejects an empty sample", () => {
    expect(() => summarize([])).toThrow("empty")
  })
})

describe("measureBundle", () => {
  test("sums raw and gzip bytes of JS and CSS assets, ignoring HTML", async () => {
    const js = "export const value = 1;\n".repeat(200)
    const css = ".a { color: red }\n".repeat(50)
    await mkdir(join(dir, "assets"))
    await writeFile(join(dir, "assets", "index.js"), js)
    await writeFile(join(dir, "assets", "index.css"), css)
    await writeFile(join(dir, "index.html"), "<html></html>")
    const size = await measureBundle(dir)
    expect(size.files.map((file) => file.file)).toEqual([join("assets", "index.css"), join("assets", "index.js")])
    expect(size.js.bytes).toBe(js.length)
    expect(size.css.bytes).toBe(css.length)
    expect(size.js.gzipBytes).toBe(gzipSize(Buffer.from(js)))
    expect(size.js.gzipBytes).toBeLessThan(js.length)
    expect(size.total.gzipBytes).toBe(size.js.gzipBytes + size.css.gzipBytes)
  })

  test("gzipSize matches a real gzip round trip", () => {
    const content = Buffer.from("zag ".repeat(1000))
    const zipped = gzipSync(content, { level: 9 })
    expect(gzipSize(content)).toBe(zipped.byteLength)
    expect(gunzipSync(zipped).equals(content)).toBe(true)
  })

  test("fails on a missing build", async () => {
    await expect(measureBundle(dir)).rejects.toThrow("build the variant first")
  })
})

const sample = (variant: Sample["variant"], phase: Sample["phase"], scriptingMs: number): Sample => ({
  variant,
  fixture: "tabs-raw",
  phase,
  iteration: 0,
  scriptingMs,
  taskMs: scriptingMs * 2,
  commitCount: 3,
  commitMs: 1,
  heapBytes: 1_000_000,
})

const stats = (mean: number): TinybenchStats => ({
  latency: { p50: mean / 2, p99: mean * 3, mean, moe: mean / 10, samplesCount: 1000 },
  throughput: { mean: 1000 / mean },
})

test("summarizeBrowser groups samples by fixture, phase and variant for every metric", () => {
  const summaries = summarizeBrowser([
    sample("runtime", "interact", 10),
    sample("runtime", "interact", 20),
    sample("zag", "interact", 5),
    sample("runtime", "mount", 1),
  ])
  expect(summaries).toHaveLength(3 * 4)
  const runtimeScripting = summaries.find(
    (row) => row.variant === "runtime" && row.phase === "interact" && row.metric === "scriptingMs",
  )
  expect(runtimeScripting?.summary).toMatchObject({ n: 2, median: 15 })
  const zagTask = summaries.find((row) => row.variant === "zag" && row.metric === "taskMs")
  expect(zagTask?.summary.median).toBe(10)
})

test("readMicroResults reads the tinybench JSON per machine and variant", async () => {
  await writeFile(join(dir, "tabs-runtime.json"), JSON.stringify(stats(0.1)))
  await writeFile(join(dir, "tabs-zag-rc.json"), JSON.stringify(stats(0.2)))
  await writeFile(join(dir, "toggle-group-zag-shared-rc-nomemo.json"), JSON.stringify(stats(0.3)))
  await writeFile(join(dir, "tabs-compiled.json"), JSON.stringify(stats(0.2)))
  await writeFile(join(dir, "notes.txt"), "ignored")
  const results = await readMicroResults(dir)
  expect(results.map(({ machine, variant }) => [machine, variant])).toEqual([
    ["tabs", "runtime"],
    ["tabs", "zag-rc"],
    ["toggle-group", "zag-shared-rc-nomemo"],
  ])
})

test("renderReport writes every section with charts, tables and escaped labels", () => {
  const browser: BrowserBenchResult = {
    options: { iterations: 2, count: 1, rounds: 1, variants: ["runtime", "zag"], fixtures: ["tabs-raw"] },
    browserVersion: "1.0",
    samples: [sample("runtime", "interact", 10), sample("zag", "interact", 5)],
    renderCounts: [
      { variant: "zag", fixture: "tabs-raw", phase: "interact", renders: 12, eventCounts: { "tabs.onValueChange": 4 } },
    ],
  }
  const bundle = (gzipBytes: number) => ({
    files: [{ file: "assets/index.js", bytes: gzipBytes * 3, gzipBytes }],
    js: { bytes: gzipBytes * 3, gzipBytes },
    css: { bytes: 0, gzipBytes: 0 },
    total: { bytes: gzipBytes * 3, gzipBytes },
  })
  const report = buildReport({
    createdAt: "2026-12-02T00:00:00.000Z",
    environment: { cpu: "<cpu>" },
    bundles: [
      { variant: "runtime", size: bundle(80_000) },
      { variant: "zag", size: bundle(78_000) },
    ],
    browser,
    micro: [{ machine: "tabs", variant: "runtime", stats: stats(0.1) }],
  })
  expect(report.environment).toEqual({ cpu: "<cpu>", chromium: "1.0" })
  const html = renderReport(report)
  expect(html).toContain("<h2>Bundle size</h2>")
  expect(html).toContain("<h2>Browser</h2>")
  expect(html).toContain("<h2>Micro</h2>")
  expect(html).toContain("-2.0 kB")
  expect(html).toContain("tabs.onValueChange 4")
  expect(html).toContain("&lt;cpu&gt;")
  expect(html).not.toContain("<cpu>")
  expect(html.match(/<figure class="chart">/g)).toHaveLength(1 + 6 + 1)
  expect(html).not.toContain("NaN")
})

test("renderReport leaves out the suites that were skipped", () => {
  const html = renderReport(buildReport({ createdAt: "now", environment: {}, bundles: [] }))
  expect(html).not.toContain("<h2>Browser</h2>")
  expect(html).not.toContain("<h2>Micro</h2>")
  expect(html).toContain("browser suite skipped")
})
