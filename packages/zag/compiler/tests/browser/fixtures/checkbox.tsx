import * as checkbox from "@zag-js/checkbox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type CheckboxFixtureProps = FixtureProps & Omit<Partial<checkbox.Props>, "id">

export default function CheckboxFixture({ log, ...props }: CheckboxFixtureProps) {
  const [fieldsetDisabled, setFieldsetDisabled] = useState(false)
  const service = useMachine(checkbox.machine, {
    id: "checkbox",
    name: "terms",
    onCheckedChange: (details) => log("onCheckedChange", details),
    ...props,
  })
  const api = checkbox.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => api.toggleChecked()}>
        Toggle
      </button>
      <button type="button" onClick={() => api.setChecked("indeterminate")}>
        Indeterminate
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
            <div {...api.getControlProps()}>
              <span {...api.getIndicatorProps()}>✓</span>
            </div>
            <span {...api.getLabelProps()}>Accept</span>
            <input {...api.getHiddenInputProps()} />
          </label>
        </fieldset>
        <button type="reset">Reset</button>
      </form>
    </div>
  )
}
