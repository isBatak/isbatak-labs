import { fileURLToPath } from "node:url"

import { chromium, type Browser, type CDPSession, type Page } from "playwright"
import { preview, type PreviewServer } from "vite"

import type { Commit } from "../src/app.tsx"
import type { FixtureName } from "../src/fixtures/names.ts"
import { variants as allVariants, type Variant } from "../src/variants.ts"
import { installRenderCounter, type RenderCounter } from "./render-counter.ts"
import { scenarios as allScenarios, type Scenario, type ScenarioOptions } from "./scenarios.ts"

const root = fileURLToPath(new URL("..", import.meta.url))

export type Phase = "mount" | "interact"

export interface Sample {
  variant: Variant
  fixture: FixtureName
  phase: Phase
  iteration: number
  scriptingMs: number
  taskMs: number
  commitCount: number
  commitMs: number
  heapBytes: number
}

export interface RenderCount {
  variant: Variant
  fixture: FixtureName
  phase: Phase
  renders: number
  eventCounts: Record<string, number>
}

export interface BrowserBenchOptions extends ScenarioOptions {
  iterations: number
  variants?: readonly Variant[] | undefined
  fixtures?: readonly FixtureName[] | undefined
  outDir?: (variant: Variant) => string
  onSample?: (sample: Sample) => void
}

export interface BrowserBenchResult {
  options: ScenarioOptions & { iterations: number; variants: Variant[]; fixtures: FixtureName[] }
  browserVersion: string
  samples: Sample[]
  renderCounts: RenderCount[]
}

interface BenchGlobal {
  zagBench: { eventCounts: Record<string, number>; commits: Commit[] }
  zagBenchRenderCounter: RenderCounter
}

const defaultOutDir = (variant: Variant) => `dist/${variant}`

const startServer = async (variant: Variant, outDir: string) => {
  const server = await preview({
    root,
    mode: variant,
    logLevel: "silent",
    build: { outDir },
    preview: { port: 0, strictPort: false, open: false },
  })
  const url = server.resolvedUrls?.local[0]
  if (!url) throw new Error(`zag-bench preview for ${variant} has no local URL`)
  return { server, url }
}

const settle = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0)))
      }),
  )

const metrics = async (cdp: CDPSession) => {
  const { metrics: list } = await cdp.send("Performance.getMetrics")
  const value = (name: string) => list.find((metric) => metric.name === name)?.value ?? 0
  return { scriptingMs: value("ScriptDuration") * 1000, taskMs: value("TaskDuration") * 1000 }
}

const heapAfterGc = async (cdp: CDPSession) => {
  await cdp.send("HeapProfiler.collectGarbage")
  const { metrics: list } = await cdp.send("Performance.getMetrics")
  return list.find((metric) => metric.name === "JSHeapUsedSize")?.value ?? 0
}

const readCommits = (page: Page) => page.evaluate(() => (window as unknown as BenchGlobal).zagBench.commits.length)

const commitStats = (page: Page, from: number) =>
  page.evaluate((start) => {
    const recent = (window as unknown as BenchGlobal).zagBench.commits.slice(start)
    return { commitCount: recent.length, commitMs: recent.reduce((sum, commit) => sum + commit.actualDuration, 0) }
  }, from)

const openFixture = async (page: Page, url: string, variant: Variant, fixture: FixtureName, count: number) => {
  await page.goto(`${url}?fixture=${fixture}&count=${count}`)
  await page.locator(`[data-fixture="${fixture}"]`).waitFor()
  await settle(page)
  const actual = await page.evaluate(() => document.documentElement.dataset.variant)
  if (actual !== variant) throw new Error(`Expected the ${variant} build at ${url}, got ${actual}`)
}

const pageErrors = (page: Page) => {
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  return () => {
    if (errors.length > 0) throw new Error(`zag-bench page errors:\n${errors.join("\n")}`)
  }
}

const measure = async (
  browser: Browser,
  url: string,
  variant: Variant,
  scenario: Scenario,
  options: ScenarioOptions,
  iteration: number,
): Promise<Sample[]> => {
  const context = await browser.newContext()
  try {
    const page = await context.newPage()
    const checkErrors = pageErrors(page)
    const cdp = await context.newCDPSession(page)
    await cdp.send("Performance.enable")
    const base = { variant, fixture: scenario.fixture, iteration }

    await openFixture(page, url, variant, scenario.fixture, options.count)
    const mounted = await metrics(cdp)
    const mount: Sample = {
      ...base,
      phase: "mount",
      ...mounted,
      ...(await commitStats(page, 0)),
      heapBytes: await heapAfterGc(cdp),
    }

    const before = await metrics(cdp)
    const commitsBefore = await readCommits(page)
    await scenario.interact(page, options)
    await settle(page)
    const after = await metrics(cdp)
    const interact: Sample = {
      ...base,
      phase: "interact",
      scriptingMs: after.scriptingMs - before.scriptingMs,
      taskMs: after.taskMs - before.taskMs,
      ...(await commitStats(page, commitsBefore)),
      heapBytes: await heapAfterGc(cdp),
    }
    checkErrors()
    return [mount, interact]
  } finally {
    await context.close()
  }
}

const countRenders = async (
  browser: Browser,
  url: string,
  variant: Variant,
  scenario: Scenario,
  options: ScenarioOptions,
): Promise<RenderCount[]> => {
  const context = await browser.newContext()
  try {
    const page = await context.newPage()
    const checkErrors = pageErrors(page)
    await page.addInitScript(installRenderCounter)
    const read = () =>
      page.evaluate(() => {
        const global = window as unknown as BenchGlobal
        return { renders: global.zagBenchRenderCounter.renders, eventCounts: { ...global.zagBench.eventCounts } }
      })
    const base = { variant, fixture: scenario.fixture }

    await openFixture(page, url, variant, scenario.fixture, options.count)
    const mounted = await read()
    await scenario.interact(page, options)
    await settle(page)
    const interacted = await read()
    checkErrors()
    return [
      { ...base, phase: "mount", ...mounted },
      {
        ...base,
        phase: "interact",
        renders: interacted.renders - mounted.renders,
        eventCounts: interacted.eventCounts,
      },
    ]
  } finally {
    await context.close()
  }
}

export async function runBrowserBench(options: BrowserBenchOptions): Promise<BrowserBenchResult> {
  const variants = [...(options.variants ?? allVariants)]
  const fixtures = [...(options.fixtures ?? allScenarios.map((scenario) => scenario.fixture))]
  const scenarios = allScenarios.filter((scenario) => fixtures.includes(scenario.fixture))
  const outDir = options.outDir ?? defaultOutDir
  const scenarioOptions = { count: options.count, rounds: options.rounds }

  const servers: PreviewServer[] = []
  const browser = await chromium.launch()
  try {
    const urls = new Map<Variant, string>()
    for (const variant of variants) {
      const { server, url } = await startServer(variant, outDir(variant))
      servers.push(server)
      urls.set(variant, url)
    }
    const urlOf = (variant: Variant) => urls.get(variant) ?? ""

    const renderCounts: RenderCount[] = []
    for (const scenario of scenarios) {
      for (const variant of variants) {
        renderCounts.push(...(await countRenders(browser, urlOf(variant), variant, scenario, scenarioOptions)))
      }
    }

    const samples: Sample[] = []
    for (let iteration = 0; iteration < options.iterations; iteration++) {
      const order = variants.map((_, index) => variants[(index + iteration) % variants.length] as Variant)
      for (const scenario of scenarios) {
        for (const variant of order) {
          const measured = await measure(browser, urlOf(variant), variant, scenario, scenarioOptions, iteration)
          for (const sample of measured) options.onSample?.(sample)
          samples.push(...measured)
        }
      }
    }

    return {
      options: { ...scenarioOptions, iterations: options.iterations, variants, fixtures },
      browserVersion: browser.version(),
      samples,
      renderCounts,
    }
  } finally {
    await browser.close()
    await Promise.all(servers.map((server) => server.close()))
  }
}
