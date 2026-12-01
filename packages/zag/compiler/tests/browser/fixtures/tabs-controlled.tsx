import { normalizeProps, useMachine } from "@zag-js/react"
import * as tabs from "@zag-js/tabs"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ControlledTabsFixtureProps = FixtureProps & {
  initialValue: string | null
  follow: boolean
}

export default function ControlledTabsFixture({ log, initialValue, follow }: ControlledTabsFixtureProps) {
  const [value, setValue] = useState(initialValue)
  const service = useMachine(tabs.machine, {
    id: "tabs",
    value,
    onValueChange: (details) => {
      log("onValueChange", details)
      if (follow) setValue(details.value)
    },
    onFocusChange: (details) => log("onFocusChange", details),
  })
  const api = tabs.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => setValue("c")}>
        Set C
      </button>
      <button type="button" onClick={() => setValue(null)}>
        Clear
      </button>
      <span data-testid="parent-value">{String(value)}</span>
      <span data-testid="api-value">{String(api.value)}</span>
      <div {...api.getRootProps()}>
        <div {...api.getListProps()}>
          <button {...api.getTriggerProps({ value: "a" })}>A</button>
          <button {...api.getTriggerProps({ value: "b" })}>B</button>
          <button {...api.getTriggerProps({ value: "c" })}>C</button>
        </div>
        <div {...api.getContentProps({ value: "a" })}>Panel A</div>
        <div {...api.getContentProps({ value: "b" })}>Panel B</div>
        <div {...api.getContentProps({ value: "c" })}>Panel C</div>
      </div>
    </div>
  )
}
