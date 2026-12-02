import * as dialog from "@zag-js/dialog"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ControlledDialogFixtureProps = FixtureProps & {
  initialOpen: boolean
  follow: boolean
}

export default function ControlledDialogFixture({ log, initialOpen, follow }: ControlledDialogFixtureProps) {
  const [open, setOpen] = useState(initialOpen)
  const service = useMachine(dialog.machine, {
    id: "dialog",
    open,
    onOpenChange: (details) => {
      log("onOpenChange", details)
      if (follow) setOpen(details.open)
    },
  })
  const api = dialog.connect(service, normalizeProps)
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
          <button {...api.getCloseTriggerProps()} aria-label="close">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
