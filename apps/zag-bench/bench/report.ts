import { readdir, readFile } from "node:fs/promises"
import { join } from "node:path"

import type { BrowserBenchResult, Phase, RenderCount, Sample } from "./browser.ts"
import type { BundleSize } from "./bundle-size.ts"
import { summarize, type Summary } from "./stats.ts"
import type { FixtureName } from "../src/fixtures/names.ts"
import { variants, type Variant } from "../src/variants.ts"

export interface TinybenchStats {
  latency: { p50: number; p99: number; mean: number; moe: number; samplesCount: number }
  throughput: { mean: number }
}

export interface MicroResult {
  machine: string
  variant: Variant
  stats: TinybenchStats
}

const microFile = new RegExp(`^(.+?)-(${variants.join("|")})\\.json$`)

export async function readMicroResults(dir: string): Promise<MicroResult[]> {
  const names = (await readdir(dir)).sort()
  const results = await Promise.all(
    names.map(async (name) => {
      const match = microFile.exec(name)
      if (!match?.[1] || !match[2]) return []
      const stats = JSON.parse(await readFile(join(dir, name), "utf8")) as TinybenchStats
      return [{ machine: match[1], variant: match[2] as Variant, stats }]
    }),
  )
  return results.flat()
}

export interface BenchInput {
  createdAt: string
  environment: Record<string, string>
  bundles: { variant: Variant; size: BundleSize }[]
  browser?: BrowserBenchResult | undefined
  micro?: MicroResult[] | undefined
}

export const browserMetrics = ["scriptingMs", "taskMs", "commitMs", "heapBytes"] as const

export type BrowserMetric = (typeof browserMetrics)[number]

export interface BrowserSummary {
  fixture: FixtureName
  phase: Phase
  variant: Variant
  metric: BrowserMetric
  summary: Summary
}

export interface MicroSummary {
  machine: string
  variant: Variant
  medianMs: number
  p99Ms: number
  meanMs: number
  ci95: { low: number; high: number }
  samples: number
  opsPerSecond: number
}

export interface BenchReport {
  createdAt: string
  environment: Record<string, string>
  options?: BrowserBenchResult["options"] | undefined
  bundles: { variant: Variant; size: BundleSize }[]
  browser: BrowserSummary[]
  renderCounts: RenderCount[]
  micro: MicroSummary[]
}

export function summarizeBrowser(samples: readonly Sample[]): BrowserSummary[] {
  const groups = new Map<string, Sample[]>()
  for (const sample of samples) {
    const key = `${sample.fixture}\0${sample.phase}\0${sample.variant}`
    groups.set(key, [...(groups.get(key) ?? []), sample])
  }
  return [...groups.values()].flatMap((group) => {
    const first = group[0]
    if (!first) return []
    return browserMetrics.map((metric) => ({
      fixture: first.fixture,
      phase: first.phase,
      variant: first.variant,
      metric,
      summary: summarize(group.map((sample) => sample[metric])),
    }))
  })
}

export function summarizeMicro(results: readonly MicroResult[]): MicroSummary[] {
  return results.map(({ machine, variant, stats }) => ({
    machine,
    variant,
    medianMs: stats.latency.p50,
    p99Ms: stats.latency.p99,
    meanMs: stats.latency.mean,
    ci95: { low: stats.latency.mean - stats.latency.moe, high: stats.latency.mean + stats.latency.moe },
    samples: stats.latency.samplesCount,
    opsPerSecond: stats.throughput.mean,
  }))
}

export function buildReport(input: BenchInput): BenchReport {
  return {
    createdAt: input.createdAt,
    environment: { ...input.environment, ...(input.browser ? { chromium: input.browser.browserVersion } : {}) },
    options: input.browser?.options,
    bundles: input.bundles,
    browser: input.browser ? summarizeBrowser(input.browser.samples) : [],
    renderCounts: input.browser?.renderCounts ?? [],
    micro: summarizeMicro(input.micro ?? []),
  }
}

interface Series {
  key: string
  label: string
  color: string
}

interface Bar {
  series: string
  value: number
  low?: number
  high?: number
  detail: string
}

interface BarGroup {
  label: string
  bars: Bar[]
}

const escapeHtml = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")

const variantSeries: Series[] = [
  { key: "runtime", label: "runtime", color: "var(--series-1)" },
  { key: "rc", label: "React Compiler", color: "var(--series-2)" },
  { key: "zag", label: "zag", color: "var(--series-3)" },
  { key: "zag-rc", label: "zag + React Compiler", color: "var(--series-4)" },
  { key: "zag-shared", label: "zag shared", color: "var(--series-5)" },
  { key: "zag-shared-rc", label: "zag shared + React Compiler", color: "var(--series-6)" },
  { key: "zag-rc-nomemo", label: "zag no memo + React Compiler", color: "var(--series-7)" },
  { key: "zag-shared-rc-nomemo", label: "zag shared, no memo + React Compiler", color: "var(--series-8)" },
]

const niceStep = (max: number) => {
  const rough = max / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const scaled = rough / power
  const nice = scaled <= 1 ? 1 : scaled <= 2 ? 2 : scaled <= 2.5 ? 2.5 : scaled <= 5 ? 5 : 10
  return nice * power
}

const formatMs = (value: number) => `${value < 1 ? value.toFixed(3) : value.toFixed(1)} ms`

const formatBytes = (value: number) =>
  value >= 1024 * 1024 ? `${(value / 1024 / 1024).toFixed(2)} MB` : `${(value / 1024).toFixed(1)} kB`

const kB = (bytes: number) => bytes / 1024

const MB = (bytes: number) => bytes / 1024 / 1024

const axis = (unit: string) => (value: number) => `${Number(value.toPrecision(3))} ${unit}`

const formatCount = (value: number) => Math.round(value).toLocaleString("en-US")

const legend = (series: readonly Series[]) =>
  `<ul class="legend">${series
    .map(
      (item) =>
        `<li><svg width="12" height="12" aria-hidden="true"><rect width="12" height="12" rx="3" fill="${item.color}"/></svg>${escapeHtml(item.label)}</li>`,
    )
    .join("")}</ul>`

const barPath = (x: number, y: number, width: number, height: number) => {
  const radius = Math.min(4, width, height / 2)
  if (width <= 0) return ""
  return `M${x},${y}h${width - radius}a${radius},${radius} 0 0 1 ${radius},${radius}v${height - 2 * radius}a${radius},${radius} 0 0 1 ${-radius},${radius}h${radius - width}z`
}

function barChart(options: {
  title: string
  description: string
  series: readonly Series[]
  groups: readonly BarGroup[]
  format: (value: number) => string
}) {
  const { series, groups, format } = options
  const labelWidth = 120
  const plotWidth = 560
  const width = labelWidth + plotWidth + 48
  const barHeight = 12
  const barGap = 2
  const groupGap = 16
  const top = 8
  const groupHeight = series.length * (barHeight + barGap) - barGap
  const height = top + groups.length * (groupHeight + groupGap) + 24
  const max = Math.max(...groups.flatMap((group) => group.bars.map((bar) => bar.high ?? bar.value)), 0)
  const step = niceStep(max || 1)
  const domain = Math.ceil((max || 1) / step) * step
  const x = (value: number) => labelWidth + (value / domain) * plotWidth
  const plotBottom = height - 24

  const ticks = Array.from({ length: Math.round(domain / step) + 1 }, (_, index) => index * step)
  const grid = ticks
    .map(
      (tick) =>
        `<line class="grid" x1="${x(tick)}" x2="${x(tick)}" y1="${top - 4}" y2="${plotBottom}"/><text class="tick" x="${x(tick)}" y="${plotBottom + 16}" text-anchor="middle">${escapeHtml(format(tick))}</text>`,
    )
    .join("")

  const rows = groups
    .map((group, groupIndex) => {
      const groupTop = top + groupIndex * (groupHeight + groupGap)
      const bars = series
        .map((item, seriesIndex) => {
          const bar = group.bars.find((candidate) => candidate.series === item.key)
          if (!bar) return ""
          const y = groupTop + seriesIndex * (barHeight + barGap)
          const whisker =
            bar.low !== undefined && bar.high !== undefined
              ? `<line class="whisker" x1="${x(bar.low)}" x2="${x(bar.high)}" y1="${y + barHeight / 2}" y2="${y + barHeight / 2}"/><line class="whisker" x1="${x(bar.low)}" x2="${x(bar.low)}" y1="${y + 3}" y2="${y + barHeight - 3}"/><line class="whisker" x1="${x(bar.high)}" x2="${x(bar.high)}" y1="${y + 3}" y2="${y + barHeight - 3}"/>`
              : ""
          return `<g class="bar"><title>${escapeHtml(`${group.label} · ${item.label}: ${bar.detail}`)}</title><rect class="hit" x="${labelWidth}" y="${y - 1}" width="${plotWidth}" height="${barHeight + 2}"/><path d="${barPath(labelWidth, y, x(bar.value) - labelWidth, barHeight)}" fill="${item.color}"/>${whisker}</g>`
        })
        .join("")
      return `<text class="label" x="${labelWidth - 8}" y="${groupTop + groupHeight / 2 + 4}" text-anchor="end">${escapeHtml(group.label)}</text>${bars}`
    })
    .join("")

  return `<figure class="chart"><figcaption><h3>${escapeHtml(options.title)}</h3><p>${escapeHtml(options.description)}</p></figcaption>${legend(series)}<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeHtml(options.title)}">${grid}<line class="axis" x1="${labelWidth}" x2="${labelWidth}" y1="${top - 4}" y2="${plotBottom}"/>${rows}</svg></figure>`
}

const table = (headers: readonly string[], rows: readonly (readonly string[])[]) =>
  `<div class="table"><table><thead><tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join("")}</tr></thead><tbody>${rows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
    .join("")}</tbody></table></div>`

const variantLabel = (key: string) => variantSeries.find((item) => item.key === key)?.label ?? key

const bundleSection = (report: BenchReport) => {
  const runtime = report.bundles.find((bundle) => bundle.variant === "runtime")?.size.total.gzipBytes
  const delta = (variant: Variant, bytes: number) =>
    runtime === undefined || variant === "runtime"
      ? "–"
      : `${bytes - runtime >= 0 ? "+" : ""}${formatBytes(bytes - runtime)}`
  const chart = barChart({
    title: "Bundle size, gzip",
    description: "All JS and CSS of the app, gzip level 9. Shorter is better.",
    series: variantSeries,
    groups: [
      {
        label: "app",
        bars: report.bundles.map((bundle) => ({
          series: bundle.variant,
          value: kB(bundle.size.total.gzipBytes),
          detail: formatBytes(bundle.size.total.gzipBytes),
        })),
      },
    ],
    format: axis("kB"),
  })
  return `<section><h2>Bundle size</h2>${chart}${table(
    ["Variant", "JS", "JS gzip", "CSS gzip", "Total gzip", "vs runtime"],
    report.bundles.map((bundle) => [
      variantLabel(bundle.variant),
      formatBytes(bundle.size.js.bytes),
      formatBytes(bundle.size.js.gzipBytes),
      formatBytes(bundle.size.css.gzipBytes),
      formatBytes(bundle.size.total.gzipBytes),
      delta(bundle.variant, bundle.size.total.gzipBytes),
    ]),
  )}</section>`
}

const identity = (value: number) => value

const metricInfo: Record<
  BrowserMetric,
  {
    label: string
    format: (value: number) => string
    scale: (value: number) => number
    axis: (value: number) => string
  }
> = {
  scriptingMs: { label: "Scripting time", format: formatMs, scale: identity, axis: axis("ms") },
  taskMs: { label: "Task time", format: formatMs, scale: identity, axis: axis("ms") },
  commitMs: { label: "React commit duration", format: formatMs, scale: identity, axis: axis("ms") },
  heapBytes: { label: "JS heap after GC", format: formatBytes, scale: MB, axis: axis("MB") },
}

const browserSection = (report: BenchReport) => {
  if (report.browser.length === 0) return ""
  const fixtures = [...new Set(report.browser.map((row) => row.fixture))]
  const phases: Phase[] = ["mount", "interact"]
  const charted: BrowserMetric[] = ["scriptingMs", "commitMs", "heapBytes"]
  const find = (fixture: FixtureName, phase: Phase, variant: string, metric: BrowserMetric) =>
    report.browser.find(
      (row) => row.fixture === fixture && row.phase === phase && row.variant === variant && row.metric === metric,
    )
  const charts = phases
    .flatMap((phase) =>
      charted.map((metric) => {
        const info = metricInfo[metric]
        return barChart({
          title: `${info.label}, ${phase}`,
          description: "Median per fixture; whiskers are the 95% confidence interval of the median. Shorter is better.",
          series: variantSeries,
          groups: fixtures.map((fixture) => ({
            label: fixture,
            bars: variantSeries.flatMap((item) => {
              const row = find(fixture, phase, item.key, metric)
              if (!row) return []
              const { median, p95, ci95, n } = row.summary
              return [
                {
                  series: item.key,
                  value: info.scale(median),
                  low: info.scale(ci95.low),
                  high: info.scale(ci95.high),
                  detail: `median ${info.format(median)}, 95% CI ${info.format(ci95.low)}–${info.format(ci95.high)}, p95 ${info.format(p95)}, n=${n}`,
                },
              ]
            }),
          })),
          format: info.axis,
        })
      }),
    )
    .join("")
  const rows = report.browser.map((row) => {
    const { format } = metricInfo[row.metric]
    const { median, p95, mean, ci95, n } = row.summary
    return [
      row.fixture,
      row.phase,
      variantLabel(row.variant),
      metricInfo[row.metric].label,
      format(median),
      `${format(ci95.low)}–${format(ci95.high)}`,
      format(p95),
      format(mean),
      String(n),
    ]
  })
  const renders = report.renderCounts.map((count) => [
    count.fixture,
    count.phase,
    variantLabel(count.variant),
    formatCount(count.renders),
    Object.entries(count.eventCounts)
      .map(([name, value]) => `${name} ${value}`)
      .join(", ") || "–",
  ])
  return `<section><h2>Browser</h2>${charts}<details><summary>All metrics as a table</summary>${table(
    ["Fixture", "Phase", "Variant", "Metric", "Median", "95% CI", "p95", "Mean", "n"],
    rows,
  )}</details><h3>Render counts</h3><p>Components that rendered, from an untimed run per scenario.</p>${table(
    ["Fixture", "Phase", "Variant", "Renders", "Callbacks"],
    renders,
  )}</section>`
}

const microSection = (report: BenchReport) => {
  if (report.micro.length === 0) return ""
  const machines = [...new Set(report.micro.map((row) => row.machine))]
  const chart = barChart({
    title: "Transition latency",
    description:
      "One send, transition and React commit in jsdom on production React. Bars are the mean; whiskers its 95% confidence interval. Shorter is better.",
    series: variantSeries,
    groups: machines.map((machine) => ({
      label: machine,
      bars: report.micro
        .filter((row) => row.machine === machine)
        .map((row) => ({
          series: row.variant,
          value: row.meanMs,
          low: row.ci95.low,
          high: row.ci95.high,
          detail: `mean ${formatMs(row.meanMs)}, median ${formatMs(row.medianMs)}, p99 ${formatMs(row.p99Ms)}`,
        })),
    })),
    format: axis("ms"),
  })
  return `<section><h2>Micro</h2>${chart}${table(
    ["Machine", "Variant", "Median", "Mean", "95% CI", "p99", "ops/s", "Samples"],
    report.micro.map((row) => [
      row.machine,
      variantLabel(row.variant),
      formatMs(row.medianMs),
      formatMs(row.meanMs),
      `${formatMs(row.ci95.low)}–${formatMs(row.ci95.high)}`,
      formatMs(row.p99Ms),
      formatCount(row.opsPerSecond),
      formatCount(row.samples),
    ]),
  )}</section>`
}

const styles = `
.viz-root {
  color-scheme: light;
  --surface-1: #ffffff;
  --text-primary: #191919;
  --text-secondary: #666666;
  --grid: #e7e7e7;
  --series-1: #257de0;
  --series-2: #f47230;
  --series-3: #00b894;
  --series-4: #f2a600;
  --series-5: #ee7fac;
  --series-6: #008a17;
  --series-7: #6a4ce2;
  --series-8: #ec4647;
}
@media (prefers-color-scheme: dark) {
  .viz-root {
    color-scheme: dark;
    --surface-1: #191919;
    --text-primary: #efefef;
    --text-secondary: #9c9c9c;
    --grid: #303030;
    --series-1: #338ced;
    --series-2: #e76624;
    --series-3: #00a888;
    --series-4: #d28e05;
    --series-5: #e24d8b;
    --series-6: #0aac23;
    --series-7: #9887ef;
    --series-8: #eb6263;
  }
}
body { margin: 0; }
.viz-root { background: var(--surface-1); color: var(--text-primary); font: 14px/1.5 system-ui, sans-serif; padding: 32px; max-width: 960px; margin: 0 auto; min-height: 100vh; }
h1 { font-size: 24px; margin: 0 0 4px; }
h2 { font-size: 20px; margin: 40px 0 8px; }
h3 { font-size: 15px; margin: 24px 0 4px; }
p, .meta { color: var(--text-secondary); margin: 0 0 8px; }
.chart { margin: 24px 0; }
.chart svg { max-width: 100%; height: auto; }
details { margin: 16px 0; }
summary { cursor: pointer; font-weight: 500; }
.chart figcaption p { margin: 0; }
.legend { display: flex; flex-wrap: wrap; gap: 16px; list-style: none; padding: 0; margin: 8px 0; color: var(--text-secondary); }
.legend li { display: flex; align-items: center; gap: 6px; }
svg text { fill: var(--text-secondary); font-size: 12px; }
svg .label { fill: var(--text-primary); }
.grid { stroke: var(--grid); stroke-width: 1; }
.axis { stroke: var(--text-secondary); stroke-width: 1; }
.whisker { stroke: var(--text-primary); stroke-width: 1.5; }
.hit { fill: transparent; }
.bar:hover .hit { fill: var(--grid); }
.table { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; font-variant-numeric: tabular-nums; }
th, td { text-align: left; padding: 4px 12px 4px 0; border-bottom: 1px solid var(--grid); white-space: nowrap; }
th { color: var(--text-secondary); font-weight: 500; }
`

export function renderReport(report: BenchReport): string {
  const environment = Object.entries(report.environment)
    .map(([key, value]) => `${key} ${value}`)
    .join(" · ")
  const options = report.options
    ? `${report.options.iterations} iterations, ${report.options.count} instances, ${report.options.rounds} rounds`
    : "browser suite skipped"
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>zag-bench report</title>
<style>${styles}</style>
</head>
<body>
<main class="viz-root">
<h1>zag-bench report</h1>
<p class="meta">${escapeHtml(report.createdAt)} · ${escapeHtml(environment)} · ${escapeHtml(options)}</p>
${bundleSection(report)}
${browserSection(report)}
${microSection(report)}
</main>
</body>
</html>
`
}
