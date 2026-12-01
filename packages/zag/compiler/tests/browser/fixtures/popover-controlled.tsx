import * as popover from "@zag-js/popover"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ControlledPopoverFixtureProps = FixtureProps & {
  initialOpen: boolean
  follow: boolean
}

export default function ControlledPopoverFixture({ log, initialOpen, follow }: ControlledPopoverFixtureProps) {
  const [open, setOpen] = useState(initialOpen)
  const service = useMachine(popover.machine, {
    id: "popover",
    open,
    onOpenChange: (details) => {
      log("onOpenChange", details)
      if (follow) setOpen(details.open)
    },
  })
  const api = popover.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        Parent toggle
      </button>
      <span data-testid="parent-open">{String(open)}</span>
      <span data-testid="api-open">{String(api.open)}</span>
      <button {...api.getTriggerProps()}>Open</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <button {...api.getCloseTriggerProps()}>Close</button>
        </div>
      </div>
    </div>
  )
}
