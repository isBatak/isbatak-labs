import { normalizeProps, useMachine } from "@zag-js/react"
import * as toggleGroup from "@zag-js/toggle-group"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ToggleGroupFixtureProps = FixtureProps &
  Omit<Partial<toggleGroup.Props>, "id"> & {
    toolbar?: boolean
  }

export default function ToggleGroupFixture({ log, toolbar = false, ...props }: ToggleGroupFixtureProps) {
  const [allDisabled, setAllDisabled] = useState(false)
  const service = useMachine(toggleGroup.machine, {
    id: "toggle-group",
    onValueChange: (details) => log("onValueChange", details),
    ...props,
  })
  const api = toggleGroup.connect(service, normalizeProps)
  const group = (
    <div {...api.getRootProps()}>
      <button {...api.getItemProps({ value: "bold", disabled: allDisabled })}>Bold</button>
      <button {...api.getItemProps({ value: "italic", disabled: allDisabled })}>Italic</button>
      <button {...api.getItemProps({ value: "strike", disabled: true })}>Strike</button>
      <button {...api.getItemProps({ value: "underline", disabled: allDisabled })}>Underline</button>
    </div>
  )
  return (
    <div>
      <button type="button" onClick={() => api.setValue(["italic", "underline"])}>
        Set
      </button>
      <button type="button" onClick={() => api.setValue([])}>
        Clear
      </button>
      <button type="button" onClick={() => setAllDisabled((disabled) => !disabled)}>
        Disable items
      </button>
      <span data-testid="state">
        {JSON.stringify({ root: api.getRootState(), value: api.value, bold: api.getItemState({ value: "bold" }) })}
      </span>
      {toolbar ? <div role="toolbar">{group}</div> : group}
      <button type="button">After</button>
    </div>
  )
}
