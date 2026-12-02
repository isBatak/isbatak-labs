import * as menu from "@zag-js/menu"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ControlledMenuFixtureProps = FixtureProps & {
  initialOpen: boolean
  initialHighlighted: string | null
  follow: boolean
}

export default function ControlledMenuFixture({
  log,
  initialOpen,
  initialHighlighted,
  follow,
}: ControlledMenuFixtureProps) {
  const [open, setOpen] = useState(initialOpen)
  const [highlighted, setHighlighted] = useState(initialHighlighted)
  const service = useMachine(menu.machine, {
    id: "menu",
    open,
    highlightedValue: highlighted,
    onOpenChange: (details) => {
      log("onOpenChange", details)
      if (follow) setOpen(details.open)
    },
    onHighlightChange: (details) => {
      log("onHighlightChange", details)
      if (follow) setHighlighted(details.highlightedValue)
    },
    onSelect: (details) => log("onSelect", details),
  })
  const api = menu.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => setOpen((current) => !current)}>
        Parent toggle
      </button>
      <button type="button" onClick={() => setHighlighted("goya")}>
        Parent Goya
      </button>
      <button {...api.getTriggerProps()}>Paintings</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <div {...api.getItemProps({ value: "bosch" })}>Bosch</div>
          <div {...api.getItemProps({ value: "goya" })}>Goya</div>
          <div {...api.getItemProps({ value: "vermeer" })}>Vermeer</div>
        </div>
      </div>
      <span data-testid="parent-open">{String(open)}</span>
    </div>
  )
}
