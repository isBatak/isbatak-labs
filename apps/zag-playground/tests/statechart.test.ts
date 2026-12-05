import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"

import { initSync, type Statechart } from "@isbatak/zag-compiler/wasm"

import { virtualNodeModules } from "../plugins/zag-files.ts"
import { compile, passDumps } from "../src/compile.ts"
import { presetSource } from "../src/preset-sources.ts"
import { playgroundPackages, presetNames } from "../src/presets.ts"
import { edgeLabel, graphEdges, layoutStatechart, leafStates, transitionText } from "../src/statechart.ts"

const wasmDir = dirname(createRequire(import.meta.url).resolve("@isbatak/zag-compiler/wasm"))
initSync({ module: readFileSync(join(wasmDir, "zag_compiler_wasm_bg.wasm")) })

const files = virtualNodeModules(playgroundPackages)

const statechartOf = (name: (typeof presetNames)[number]) => {
  const chart = compile(files, presetSource(name), null).machines[0]?.statechart
  if (chart === undefined) throw new Error(`no statechart for ${name}`)
  return chart
}

test.each(presetNames)("the %s statechart lays out every leaf state with edges between laid-out nodes", (name) => {
  const chart = statechartOf(name)
  const layout = layoutStatechart(chart)
  const nodes = new Map(layout.nodes.map((node) => [node.name, node]))
  expect([...nodes.keys()].sort()).toEqual(leafStates(chart).sort())
  if (chart.initial !== undefined) expect(nodes.get(chart.initial)?.initial).toBe(true)
  for (const edge of layout.edges) {
    expect(nodes.has(edge.source) && nodes.has(edge.target)).toBe(true)
    expect(edge.labelY).toBeLessThan(layout.height)
  }
  for (const node of layout.nodes) {
    expect(node.x + node.width).toBeLessThanOrEqual(layout.width)
    expect(node.y + node.height).toBeLessThanOrEqual(layout.height)
  }
  const overlapping = layout.nodes.some((a) =>
    layout.nodes.some((b) => a !== b && a.x === b.x && Math.abs(a.y - b.y) < a.height),
  )
  expect(overlapping).toBe(false)
})

test("the tabs statechart starts in idle and moves to focused on TAB_FOCUS and TAB_CLICK", () => {
  const chart = statechartOf("tabs")
  expect(chart.initial).toBe("idle")
  expect(chart.bindables.find((bindable) => bindable.key === "value")?.controlledBy).toBe("value")
  const toFocused = graphEdges(chart).get("idle\u0000focused")
  expect(toFocused?.events).toEqual(["TAB_FOCUS", "TAB_CLICK"])
  expect(edgeLabel(toFocused?.events ?? [])).toBe("TAB_FOCUS +1")
})

test("compound states fan their transitions out to their leaves, and targetless transitions draw no edge", () => {
  const chart: Statechart = {
    initial: "open.idle",
    effects: [],
    bindables: [],
    states: [
      { name: "closed", tags: [], effects: [] },
      { name: "open", initial: "idle", tags: [], effects: [] },
      { name: "open.idle", parent: "open", tags: [], effects: [] },
      { name: "open.hovered", parent: "open", tags: [], effects: [] },
    ],
    transitions: [
      { source: "open", event: "CLOSE", target: "closed", reenter: false },
      { source: "open.idle", event: "PING", actions: "[log]", reenter: false },
      { source: "open.idle", event: "AGAIN", target: "open.idle", reenter: true },
      { event: "RESET", target: "closed", reenter: false },
    ],
  }
  expect(leafStates(chart)).toEqual(["closed", "open.idle", "open.hovered"])
  expect([...graphEdges(chart).keys()].map((key) => key.replace("\u0000", " -> "))).toEqual([
    "open.idle -> closed",
    "open.hovered -> closed",
    "open.idle -> open.idle",
  ])
  expect(transitionText(chart.transitions[2]!)).toBe("AGAIN → open.idle (reenter)")
  expect(transitionText({ event: "GO", guard: "not(disabled)", actions: "[a, b]", reenter: false })).toBe(
    "GO [not(disabled)] / [a, b]",
  )
})

test("the pass dumps list the Machine IR, statechart, Phase 1 hook, call site and every hook module", () => {
  const passes = compile(files, presetSource("tabs"), null)
  const dumps = passDumps(passes)
  expect(dumps.map((dump) => dump.id.replace(/\?.*$/, ""))).toEqual([
    "ir:@zag-js/tabs",
    "statechart:@zag-js/tabs",
    "hook:@zag-js/tabs",
    "transform",
    ...passes.transform.hooks.map((hook) => `module:${hook.id.replace("\0", "").replace(/\?.*$/, "")}`),
  ])
  expect(dumps[0]?.code).toContain("focused")
  expect(JSON.parse(dumps[1]?.code ?? "null").initial).toBe("idle")
  expect(dumps[2]?.code).toContain("function useTabsMachine")
  expect(dumps.find((dump) => dump.id === "transform")?.code).toBe(passes.transform.code)
})
