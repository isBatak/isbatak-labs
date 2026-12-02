import * as accordion from "@zag-js/accordion"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ControlledAccordionFixtureProps = FixtureProps & {
  initialValue: string[]
  follow: boolean
  multiple?: boolean
}

export default function ControlledAccordionFixture({
  log,
  initialValue,
  follow,
  multiple,
}: ControlledAccordionFixtureProps) {
  const [value, setValue] = useState(initialValue)
  const service = useMachine(accordion.machine, {
    id: "accordion",
    value,
    multiple,
    collapsible: true,
    onValueChange: (details) => {
      log("onValueChange", details)
      if (follow) setValue(details.value)
    },
    onFocusChange: (details) => log("onFocusChange", details),
  })
  const api = accordion.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => setValue(["c"])}>
        Set C
      </button>
      <button type="button" onClick={() => setValue([])}>
        Clear
      </button>
      <span data-testid="parent-value">{value.join(",")}</span>
      <span data-testid="api-value">{api.value.join(",")}</span>
      <div {...api.getRootProps()}>
        <div {...api.getItemProps({ value: "a" })}>
          <button {...api.getItemTriggerProps({ value: "a" })}>A</button>
          <div {...api.getItemContentProps({ value: "a" })}>Panel A</div>
        </div>
        <div {...api.getItemProps({ value: "b" })}>
          <button {...api.getItemTriggerProps({ value: "b" })}>B</button>
          <div {...api.getItemContentProps({ value: "b" })}>Panel B</div>
        </div>
        <div {...api.getItemProps({ value: "c" })}>
          <button {...api.getItemTriggerProps({ value: "c" })}>C</button>
          <div {...api.getItemContentProps({ value: "c" })}>Panel C</div>
        </div>
      </div>
    </div>
  )
}
