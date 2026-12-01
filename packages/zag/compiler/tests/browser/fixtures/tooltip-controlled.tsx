import { normalizeProps, useMachine } from "@zag-js/react"
import * as tooltip from "@zag-js/tooltip"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ControlledTooltipFixtureProps = FixtureProps & {
  initialOpen: boolean
  follow: boolean
}

export default function ControlledTooltipFixture({ log, initialOpen, follow }: ControlledTooltipFixtureProps) {
  const [open, setOpen] = useState(initialOpen)
  const service = useMachine(tooltip.machine, {
    id: "tooltip",
    open,
    onOpenChange: (details) => {
      log("onOpenChange", details)
      if (follow) setOpen(details.open)
    },
  })
  const api = tooltip.connect(service, normalizeProps)
  return (
    <div style={{ display: "flex", gap: "60px", padding: "40px" }}>
      <button type="button">Outside</button>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        Parent toggle
      </button>
      <span data-testid="parent-open">{String(open)}</span>
      <span data-testid="api-open">{String(api.open)}</span>
      <button {...api.getTriggerProps()}>Trigger</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>Tip</div>
      </div>
    </div>
  )
}
