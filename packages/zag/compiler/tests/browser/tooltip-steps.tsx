import { useState, type ComponentType } from "react"
import { page, userEvent } from "vitest/browser"

import { store } from "../../node_modules/@zag-js/tooltip/dist/tooltip.store.mjs"
import type { FixtureProps, Step } from "./harness.tsx"

const resetStore = () => {
  store.update({ id: null, prevId: null, instant: false })
  return true
}

export const withFreshStore = <P extends FixtureProps>(Component: ComponentType<P>) =>
  function FreshStore(props: P) {
    useState(resetStore)
    return <Component {...props} />
  }

const button = (name: string) => page.getByRole("button", { name, exact: true })

export const hover = (name: string): Step => ({ name: `hover ${name}`, run: () => userEvent.hover(button(name)) })

export const click = (name: string): Step => ({ name: `click ${name}`, run: () => userEvent.click(button(name)) })

export const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

export const tab: Step = { name: "Tab", run: () => userEvent.tab() }

interface Timer {
  at: number
  callback: (...args: unknown[]) => void
  args: unknown[]
}

const clock = { now: 0, nextId: 1, timers: new Map<number, Timer>() }

const fakeSetTimeout = (callback: (...args: unknown[]) => void, ms = 0, ...args: unknown[]) => {
  const id = clock.nextId++
  clock.timers.set(id, { at: clock.now + Math.max(0, ms), callback, args })
  return id
}

const fakeClearTimeout = (id?: number) => {
  if (id !== undefined) clock.timers.delete(id)
}

const nextDue = (until: number) => {
  let due: [number, Timer] | undefined
  for (const entry of clock.timers) {
    if (entry[1].at <= until && (!due || entry[1].at < due[1].at)) due = entry
  }
  return due
}

const advance = (ms: number) => {
  const until = clock.now + ms
  for (let due = nextDue(until); due; due = nextDue(until)) {
    const [id, timer] = due
    clock.timers.delete(id)
    clock.now = timer.at
    timer.callback(...timer.args)
  }
  clock.now = until
}

export const wait = (ms: number): Step => ({ name: `wait ${ms}ms`, run: () => advance(ms) })

export const script = (...steps: Step[]) => [hover("Outside"), ...steps, hover("Outside")]

export const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

export const testIdText = (dom: string, testId: string) =>
  new RegExp(`data-testid="${testId}">\\n\\s*"([^"]*)"`).exec(dom)?.[1]

export const useFakeTimeouts = () => {
  const { setTimeout: realSetTimeout, clearTimeout: realClearTimeout } = globalThis
  beforeEach(() => {
    clock.now = 0
    clock.timers.clear()
    globalThis.setTimeout = fakeSetTimeout as typeof setTimeout
    globalThis.clearTimeout = fakeClearTimeout as typeof clearTimeout
  })
  afterEach(() => {
    globalThis.setTimeout = realSetTimeout
    globalThis.clearTimeout = realClearTimeout
  })
}
