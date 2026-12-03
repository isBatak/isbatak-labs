import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { build } from "vite"

import { runBrowserBench, type BrowserBenchResult } from "../bench/browser.ts"
import { fixtureNames, type FixtureName } from "../src/fixtures/names.ts"
import type { Variant } from "../src/variants.ts"

const root = fileURLToPath(new URL("..", import.meta.url))
const variants: Variant[] = ["runtime", "zag-rc"]

let outRoot = ""
let result: BrowserBenchResult

beforeAll(async () => {
  outRoot = await mkdtemp(join(tmpdir(), "zag-bench-"))
  for (const variant of variants) {
    await build({ root, mode: variant, logLevel: "silent", build: { outDir: join(outRoot, variant) } })
  }
  result = await runBrowserBench({
    iterations: 2,
    count: 2,
    rounds: 1,
    variants,
    outDir: (variant) => join(outRoot, variant),
  })
}, 240_000)

afterAll(async () => {
  if (outRoot) await rm(outRoot, { recursive: true, force: true })
})

const dashboardEvents = {
  "select.onOpenChange": 2,
  "select.onValueChange": 1,
  "combobox.onInputValueChange": 3,
  "combobox.onOpenChange": 2,
  "combobox.onValueChange": 2,
  "tooltip.onOpenChange": 2,
  "popover.onOpenChange": 2,
  "popover.onEscapeKeyDown": 1,
  "menu.onOpenChange": 2,
  "menu.onSelect": 1,
  "dialog.onOpenChange": 1,
  "tabs.onValueChange": 2,
  "accordion.onValueChange": 4,
  "checkbox.onCheckedChange": 1,
  "switch.onCheckedChange": 1,
  "toggleGroup.onValueChange": 1,
}

const expectedEvents: Record<FixtureName, Record<string, number>> = {
  "tabs-raw": { "tabs.onFocusChange": 5, "tabs.onValueChange": 4 },
  "tabs-ark": { "tabs.onFocusChange": 5, "tabs.onValueChange": 4 },
  "popover-raw": { "popover.onOpenChange": 2, "popover.onEscapeKeyDown": 1 },
  "popover-ark": { "popover.onOpenChange": 2, "popover.onEscapeKeyDown": 1 },
  "tooltip-raw": { "tooltip.onOpenChange": 2 },
  "tooltip-ark": { "tooltip.onOpenChange": 2 },
  "dashboard-raw": dashboardEvents,
  "dashboard-ark": dashboardEvents,
}

test("records a mount and an interact sample per iteration, fixture and variant", () => {
  expect(result.samples).toHaveLength(2 * fixtureNames.length * variants.length * 2)
  for (const sample of result.samples) {
    const label = `${sample.fixture} ${sample.phase} ${sample.variant}`
    expect(sample.scriptingMs, label).toBeGreaterThan(0)
    expect(sample.taskMs, label).toBeGreaterThanOrEqual(sample.scriptingMs)
    expect(sample.commitCount, label).toBeGreaterThan(0)
    expect(sample.commitMs, label).toBeGreaterThan(0)
    expect(sample.heapBytes, label).toBeGreaterThan(0)
  }
})

test.each(fixtureNames)("drives %s the same way in every variant", (fixture) => {
  for (const variant of variants) {
    const counts = result.renderCounts.filter((count) => count.fixture === fixture && count.variant === variant)
    expect(counts.map((count) => count.eventCounts)).toEqual([{}, expectedEvents[fixture]])
  }
})

test.each(fixtureNames)("counts renders for %s, with React Compiler skipping the parent re-renders", (fixture) => {
  const renders = (variant: Variant, phase: "mount" | "interact") =>
    result.renderCounts.find((count) => count.fixture === fixture && count.variant === variant && count.phase === phase)
      ?.renders ?? 0
  const pairedMountRenders: Partial<Record<FixtureName, number>> = {
    "tabs-ark": 2,
    "popover-ark": 0,
    "tooltip-ark": 0,
    "dashboard-ark": 4,
  }
  expect(renders("runtime", "mount")).toBeGreaterThan(0)
  if (fixture === "dashboard-raw") {
    expect(renders("zag-rc", "mount")).toBeLessThan(renders("runtime", "mount"))
  } else if (fixture in pairedMountRenders) {
    expect(renders("zag-rc", "mount")).toBeLessThanOrEqual(
      renders("runtime", "mount") + (pairedMountRenders[fixture] ?? 0),
    )
  } else {
    expect(renders("zag-rc", "mount")).toBe(renders("runtime", "mount"))
  }
  expect(renders("zag-rc", "interact")).toBeLessThan(renders("runtime", "interact"))
})
