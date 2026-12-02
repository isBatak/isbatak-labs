import { normalizeProps, useMachine } from "@zag-js/react"
import * as toggleGroup from "@zag-js/toggle-group"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ControlledToggleGroupFixtureProps = FixtureProps & {
  initialValue: string[]
  follow: boolean
}

export default function ControlledToggleGroupFixture({ log, initialValue, follow }: ControlledToggleGroupFixtureProps) {
  const [value, setValue] = useState(initialValue)
  const service = useMachine(toggleGroup.machine, {
    id: "toggle-group",
    value,
    onValueChange: (details) => {
      log("onValueChange", details)
      if (follow) setValue(details.value)
    },
  })
  const api = toggleGroup.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => setValue(["italic"])}>
        Parent italic
      </button>
      <button type="button" onClick={() => api.setValue(["bold"])}>
        Api bold
      </button>
      <span data-testid="parent-value">{value.join(",")}</span>
      <span data-testid="api-value">{api.value.join(",")}</span>
      <div {...api.getRootProps()}>
        <button {...api.getItemProps({ value: "bold" })}>Bold</button>
        <button {...api.getItemProps({ value: "italic" })}>Italic</button>
      </div>
    </div>
  )
}
