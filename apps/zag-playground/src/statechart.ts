import type { ChartTransition, Statechart } from "@isbatak/zag-compiler/wasm"

export interface ChartNode {
  name: string
  x: number
  y: number
  width: number
  height: number
  initial: boolean
}

export interface ChartEdge {
  source: string
  target: string
  events: string[]
  path: string
  labelX: number
  labelY: number
  anchor?: "start"
}

export interface ChartLayout {
  width: number
  height: number
  nodes: ChartNode[]
  edges: ChartEdge[]
}

const nodeHeight = 36
const columnGap = 120
const rowGap = 48
const padding = 48
const charWidth = 7.2

const nodeWidth = (name: string) => Math.max(96, Math.ceil(name.length * charWidth) + 32)

export const leafStates = (chart: Statechart) => {
  const parents = new Set(chart.states.flatMap((state) => (state.parent === undefined ? [] : [state.parent])))
  return chart.states.filter((state) => state.initial === undefined && !parents.has(state.name)).map(({ name }) => name)
}

const sourceLeaves = (leaves: string[], source: string) =>
  leaves.filter((leaf) => leaf === source || leaf.startsWith(`${source}.`))

export function graphEdges(chart: Statechart): Map<string, { source: string; target: string; events: string[] }> {
  const leaves = leafStates(chart)
  const edges = new Map<string, { source: string; target: string; events: string[] }>()
  const add = (source: string, transition: ChartTransition, target: string) => {
    const key = `${source}\u0000${target}`
    const edge = edges.get(key) ?? { source, target, events: [] }
    if (!edge.events.includes(transition.event)) edge.events.push(transition.event)
    edges.set(key, edge)
  }
  for (const transition of chart.transitions) {
    if (transition.source === undefined || transition.target === undefined) continue
    const target = transition.target
    if (!leaves.includes(target)) continue
    for (const source of sourceLeaves(leaves, transition.source)) {
      if (source !== target || transition.reenter) add(source, transition, target)
    }
  }
  return edges
}

const layers = (leaves: string[], start: string | undefined, edges: { source: string; target: string }[]) => {
  const depth = new Map<string, number>()
  const queue = start !== undefined && leaves.includes(start) ? [start] : leaves.slice(0, 1)
  for (const name of queue) depth.set(name, 0)
  while (queue.length > 0) {
    const current = queue.shift() as string
    for (const edge of edges) {
      if (edge.source !== current || depth.has(edge.target)) continue
      depth.set(edge.target, (depth.get(current) ?? 0) + 1)
      queue.push(edge.target)
    }
  }
  const unreachable = Math.max(-1, ...depth.values()) + 1
  for (const name of leaves) if (!depth.has(name)) depth.set(name, unreachable)
  return depth
}

export const edgeLabel = (events: string[]) => (events.length === 1 ? events[0] : `${events[0]} +${events.length - 1}`)

export function layoutStatechart(chart: Statechart): ChartLayout {
  const leaves = leafStates(chart)
  const grouped = [...graphEdges(chart).values()]
  const depth = layers(leaves, chart.initial, grouped)
  const columns: string[][] = []
  for (const name of leaves) {
    const column = depth.get(name) ?? 0
    columns[column] = [...(columns[column] ?? []), name]
  }
  const nodes = new Map<string, ChartNode>()
  let x = padding
  let height = 0
  for (const column of columns) {
    if (column === undefined) continue
    const width = Math.max(...column.map(nodeWidth))
    column.forEach((name, row) => {
      const y = padding + row * (nodeHeight + rowGap)
      nodes.set(name, { name, x, y, width, height: nodeHeight, initial: name === chart.initial })
      height = Math.max(height, y + nodeHeight)
    })
    x += width + columnGap
  }
  const edges = grouped.flatMap(({ source, target, events }): ChartEdge[] => {
    const from = nodes.get(source)
    const to = nodes.get(target)
    if (from === undefined || to === undefined) return []
    if (from === to) {
      const left = from.x + from.width * 0.3
      const right = from.x + from.width * 0.7
      return [
        {
          source,
          target,
          events,
          path: `M ${left} ${from.y} C ${left} ${from.y - 32}, ${right} ${from.y - 32}, ${right} ${from.y}`,
          labelX: from.x + from.width / 2,
          labelY: from.y - 30,
        },
      ]
    }
    if (to.x > from.x) {
      const x1 = from.x + from.width
      const y1 = from.y + from.height / 2
      const x2 = to.x
      const y2 = to.y + to.height / 2
      const bend = (x2 - x1) / 2
      return [
        {
          source,
          target,
          events,
          path: `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`,
          labelX: (x1 + x2) / 2,
          labelY: (y1 + y2) / 2 - 6,
        },
      ]
    }
    if (to.x === from.x) {
      const x1 = from.x + from.width
      const y1 = from.y + from.height / 2 + (to.y > from.y ? 6 : -6)
      const y2 = to.y + to.height / 2 + (to.y > from.y ? -6 : 6)
      const bulge = x1 + 28 + Math.abs(y2 - y1) / 4
      return [
        {
          source,
          target,
          events,
          path: `M ${x1} ${y1} C ${bulge} ${y1}, ${bulge} ${y2}, ${x1} ${y2}`,
          labelX: x1 + (bulge - x1) * 0.75 + 4,
          labelY: (y1 + y2) / 2 + 4,
          anchor: "start",
        },
      ]
    }
    const x1 = from.x + from.width / 2
    const y1 = from.y + from.height
    const x2 = to.x + to.width / 2
    const y2 = to.y + to.height
    const dip = Math.max(y1, y2) + 36 + Math.abs(x1 - x2) / 10
    return [
      {
        source,
        target,
        events,
        path: `M ${x1} ${y1} C ${x1} ${dip}, ${x2} ${dip}, ${x2} ${y2}`,
        labelX: (x1 + x2) / 2,
        labelY: dip - 6,
      },
    ]
  })
  const lowest = Math.max(height, ...edges.map((edge) => edge.labelY + 12))
  const widest = Math.max(
    x - columnGap + padding,
    padding * 2,
    ...edges.map((edge) => (edge.anchor === "start" ? edge.labelX + edgeLabel(edge.events).length * charWidth + 8 : 0)),
  )
  return {
    width: widest,
    height: lowest + padding,
    nodes: [...nodes.values()],
    edges,
  }
}

export function transitionText(transition: ChartTransition): string {
  const guard = transition.guard === undefined ? "" : ` [${transition.guard}]`
  const target =
    transition.target === undefined ? "" : ` → ${transition.target}${transition.reenter ? " (reenter)" : ""}`
  const actions = transition.actions === undefined ? "" : ` / ${transition.actions}`
  return `${transition.event}${guard}${target}${actions}`
}
