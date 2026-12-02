import { normalizeProps, useMachine } from "@zag-js/react"
import * as zagSwitch from "@zag-js/switch"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type SwitchFixtureProps = FixtureProps & Omit<Partial<zagSwitch.Props>, "id">

export default function SwitchFixture({ log, ...props }: SwitchFixtureProps) {
  const [fieldsetDisabled, setFieldsetDisabled] = useState(false)
  const service = useMachine(zagSwitch.machine, {
    id: "switch",
    name: "notifications",
    onCheckedChange: (details) => log("onCheckedChange", details),
    ...props,
  })
  const api = zagSwitch.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => api.toggleChecked()}>
        Toggle
      </button>
      <button type="button" onClick={() => api.setChecked(true)}>
        On
      </button>
      <button type="button" onClick={() => setFieldsetDisabled((disabled) => !disabled)}>
        Fieldset
      </button>
      <span data-testid="state">{JSON.stringify(api.getRootState())}</span>
      <form
        onChange={(event) => {
          const target = event.nativeEvent.target
          if (target instanceof HTMLInputElement) log("form change", { checked: target.checked })
        }}
      >
        <fieldset disabled={fieldsetDisabled}>
          <label {...api.getRootProps()}>
            <span {...api.getControlProps()}>
              <span {...api.getThumbProps()} />
            </span>
            <span {...api.getLabelProps()}>Notify</span>
            <input {...api.getHiddenInputProps()} />
          </label>
        </fieldset>
        <button type="reset">Reset</button>
      </form>
    </div>
  )
}
