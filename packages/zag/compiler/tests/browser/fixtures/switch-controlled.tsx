import { normalizeProps, useMachine } from "@zag-js/react"
import * as zagSwitch from "@zag-js/switch"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ControlledSwitchFixtureProps = FixtureProps & {
  initialChecked: boolean
  follow: boolean
}

export default function ControlledSwitchFixture({ log, initialChecked, follow }: ControlledSwitchFixtureProps) {
  const [checked, setChecked] = useState(initialChecked)
  const service = useMachine(zagSwitch.machine, {
    id: "switch",
    checked,
    onCheckedChange: (details) => {
      log("onCheckedChange", details)
      if (follow) setChecked(details.checked)
    },
  })
  const api = zagSwitch.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => setChecked((current) => !current)}>
        Flip
      </button>
      <button type="button" onClick={() => api.toggleChecked()}>
        Toggle
      </button>
      <span data-testid="parent-checked">{String(checked)}</span>
      <span data-testid="api-checked">{String(api.checked)}</span>
      <label {...api.getRootProps()}>
        <span {...api.getControlProps()}>
          <span {...api.getThumbProps()} />
        </span>
        <span {...api.getLabelProps()}>Notify</span>
        <input {...api.getHiddenInputProps()} />
      </label>
    </div>
  )
}
