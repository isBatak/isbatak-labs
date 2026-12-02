import * as checkbox from "@zag-js/checkbox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ControlledCheckboxFixtureProps = FixtureProps & {
  initialChecked: checkbox.CheckedState
  follow: boolean
}

export default function ControlledCheckboxFixture({ log, initialChecked, follow }: ControlledCheckboxFixtureProps) {
  const [checked, setChecked] = useState(initialChecked)
  const service = useMachine(checkbox.machine, {
    id: "checkbox",
    checked,
    onCheckedChange: (details) => {
      log("onCheckedChange", details)
      if (follow) setChecked(details.checked)
    },
  })
  const api = checkbox.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => setChecked(true)}>
        Check
      </button>
      <button type="button" onClick={() => setChecked("indeterminate")}>
        Indeterminate
      </button>
      <button type="button" onClick={() => api.toggleChecked()}>
        Toggle
      </button>
      <span data-testid="parent-checked">{String(checked)}</span>
      <span data-testid="api-checked">{String(api.checkedState)}</span>
      <label {...api.getRootProps()}>
        <div {...api.getControlProps()}>
          <span {...api.getIndicatorProps()}>✓</span>
        </div>
        <span {...api.getLabelProps()}>Accept</span>
        <input {...api.getHiddenInputProps()} />
      </label>
    </div>
  )
}
