import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export function Counter({ log }: FixtureProps) {
  const [count, setCount] = useState(0)
  return (
    <button
      type="button"
      data-count={count}
      onClick={() => {
        log("onCount", { count: count + 1 })
        setCount(count + 1)
      }}
    >
      Count
    </button>
  )
}

export function DoubleCounter({ log }: FixtureProps) {
  const [count, setCount] = useState(0)
  return (
    <button
      type="button"
      data-count={count}
      onClick={() => {
        log("onCount", { count: count + 2 })
        setCount(count + 2)
      }}
    >
      Count
    </button>
  )
}
