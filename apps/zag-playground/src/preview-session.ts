import type { Side } from "./preview-graph.ts"

export interface LogEntry {
  id: number
  kind: "event" | "callback"
  text: string
}

export interface SideCounts {
  renders: number
  commits: number
}

export interface PreviewSnapshot {
  logs: Record<Side, LogEntry[]>
  counts: Record<Side, SideCounts>
}

const maxEntries = 200

const formatValue = (value: unknown): string => {
  if (typeof value === "string") return value
  if (typeof value === "function") return "ƒ"
  if (typeof Node !== "undefined" && value instanceof Node) return `<${value.nodeName.toLowerCase()}>`
  try {
    return (
      JSON.stringify(value, (_key, inner: unknown) => {
        if (typeof inner === "function") return "ƒ"
        if (typeof Node !== "undefined" && inner instanceof Node) return `<${inner.nodeName.toLowerCase()}>`
        return inner
      }) ?? String(value)
    )
  } catch {
    return String(value)
  }
}

export const formatLogArgs = (args: unknown[]) => args.map(formatValue).join(" ")

export function describeTarget(target: EventTarget | null): string {
  if (target === null || !("tagName" in target) || typeof target.tagName !== "string") return "page"
  const element = target as Element
  const tag = element.tagName.toLowerCase()
  const label = element.getAttribute("aria-label") ?? element.textContent?.replace(/\s+/g, " ").trim() ?? ""
  if (label === "") return tag
  return `${tag} "${label.length > 32 ? `${label.slice(0, 31)}…` : label}"`
}

const emptyCounts = (): Record<Side, SideCounts> => ({
  runtime: { renders: 0, commits: 0 },
  compiled: { renders: 0, commits: 0 },
})

export class PreviewSession {
  private snapshot: PreviewSnapshot = { logs: { runtime: [], compiled: [] }, counts: emptyCounts() }
  private readonly listeners = new Set<() => void>()
  private nextId = 0
  private scheduled = false
  private pending: PreviewSnapshot | null = null

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  readonly getSnapshot = () => this.snapshot

  log(side: Side, kind: LogEntry["kind"], text: string) {
    const current = this.draft()
    const entries = [...current.logs[side], { id: this.nextId++, kind, text }].slice(-maxEntries)
    this.update({ ...current, logs: { ...current.logs, [side]: entries } })
  }

  count(side: Side, key: keyof SideCounts) {
    const current = this.draft()
    const counts = { ...current.counts[side], [key]: current.counts[side][key] + 1 }
    this.update({ ...current, counts: { ...current.counts, [side]: counts } })
  }

  clearLog() {
    this.update({ ...this.draft(), logs: { runtime: [], compiled: [] } })
  }

  reset() {
    this.update({ logs: { runtime: [], compiled: [] }, counts: emptyCounts() })
  }

  private draft() {
    return this.pending ?? this.snapshot
  }

  private update(next: PreviewSnapshot) {
    this.pending = next
    if (this.scheduled) return
    this.scheduled = true
    queueMicrotask(() => {
      this.scheduled = false
      if (this.pending !== null) this.snapshot = this.pending
      this.pending = null
      for (const listener of this.listeners) listener()
    })
  }
}
