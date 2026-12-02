import { normalizeProps, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"
import { bosch, bruegel, goya, painters, vermeer } from "./select.tsx"

export type ControlledSelectFixtureProps = FixtureProps & {
  initialValue: string[]
  initialOpen: boolean
  follow: boolean
}

export default function ControlledSelectFixture({
  log,
  initialValue,
  initialOpen,
  follow,
}: ControlledSelectFixtureProps) {
  const [value, setValue] = useState(initialValue)
  const [open, setOpen] = useState(initialOpen)
  const service = useMachine(select.machine, {
    id: "select",
    collection: painters,
    value,
    open,
    onValueChange: (details) => {
      log("onValueChange", details)
      if (follow) setValue(details.value)
    },
    onOpenChange: (details) => {
      log("onOpenChange", details)
      if (follow) setOpen(details.open)
    },
  })
  const api = select.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => setValue(["vermeer"])}>
        Parent Vermeer
      </button>
      <button type="button" onClick={() => setOpen((current) => !current)}>
        Parent toggle
      </button>
      <span data-testid="parent-value">{JSON.stringify(value)}</span>
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Painter</label>
        <button {...api.getTriggerProps()}>
          <span {...api.getValueTextProps()}>{api.valueAsString || "Pick a painter"}</span>
        </button>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <ul {...api.getListProps()}>
              <li {...api.getItemProps({ item: bosch })}>Bosch</li>
              <li {...api.getItemProps({ item: bruegel })}>Bruegel</li>
              <li {...api.getItemProps({ item: goya })}>Goya</li>
              <li {...api.getItemProps({ item: vermeer })}>Vermeer</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
