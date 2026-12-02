import { Profiler, useState, type ProfilerOnRenderCallback } from "react"

import { fixtures, isFixtureName, type FixtureName } from "./fixtures/index.ts"

export const eventCounts: Record<string, number> = {}

export interface Commit {
  phase: "mount" | "update" | "nested-update"
  actualDuration: number
}

export const commits: Commit[] = []

const recordCommit: ProfilerOnRenderCallback = (_id, phase, actualDuration) => {
  commits.push({ phase, actualDuration })
}

const recordEvent = (name: string) => {
  eventCounts[name] = (eventCounts[name] ?? 0) + 1
}

interface ShellProps {
  fixture: FixtureName
  count: number
}

function Shell({ fixture, count }: ShellProps) {
  const [renders, setRenders] = useState(0)
  const Fixture = fixtures[fixture]
  return (
    <main>
      <header>
        <button type="button" data-testid="rerender-parent" onClick={() => setRenders((value) => value + 1)}>
          Re-render parent
        </button>
        <output data-testid="parent-renders">{renders}</output>
      </header>
      <Profiler id="fixture" onRender={recordCommit}>
        <Fixture count={count} onEvent={(name) => recordEvent(name)} />
      </Profiler>
    </main>
  )
}

function Index() {
  return (
    <nav>
      <h1>zag-bench fixtures</h1>
      <ul>
        <li>
          <a href="?fixture=tabs-raw">tabs-raw</a>
        </li>
        <li>
          <a href="?fixture=tabs-ark">tabs-ark</a>
        </li>
        <li>
          <a href="?fixture=popover-raw">popover-raw</a>
        </li>
        <li>
          <a href="?fixture=popover-ark">popover-ark</a>
        </li>
        <li>
          <a href="?fixture=tooltip-raw">tooltip-raw</a>
        </li>
        <li>
          <a href="?fixture=tooltip-ark">tooltip-ark</a>
        </li>
        <li>
          <a href="?fixture=dashboard-raw">dashboard-raw</a>
        </li>
        <li>
          <a href="?fixture=dashboard-ark">dashboard-ark</a>
        </li>
      </ul>
    </nav>
  )
}

export function App({ search }: { search: string }) {
  const params = new URLSearchParams(search)
  const fixture = params.get("fixture")
  if (fixture === null) return <Index />
  if (!isFixtureName(fixture)) throw new Error(`Unknown zag-bench fixture "${fixture}"`)
  const count = Number(params.get("count") ?? "1")
  if (!Number.isInteger(count) || count < 1) throw new Error(`Invalid zag-bench count "${params.get("count")}"`)
  return <Shell fixture={fixture} count={count} />
}
