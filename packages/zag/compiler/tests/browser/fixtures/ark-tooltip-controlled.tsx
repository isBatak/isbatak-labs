import { Tooltip } from "@ark-ui/react/tooltip"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkControlledTooltipFixtureProps = FixtureProps & {
  initialOpen: boolean
  follow: boolean
}

export default function ArkControlledTooltipFixture({ log, initialOpen, follow }: ArkControlledTooltipFixtureProps) {
  const [open, setOpen] = useState(initialOpen)
  return (
    <div style={{ display: "flex", gap: "60px", padding: "40px" }}>
      <button type="button">Outside</button>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        Parent toggle
      </button>
      <span data-testid="parent-open">{String(open)}</span>
      <Tooltip.Root
        id="tooltip"
        open={open}
        onOpenChange={(details) => {
          log("onOpenChange", details)
          if (follow) setOpen(details.open)
        }}
      >
        <Tooltip.Context>{(api) => <span data-testid="api-open">{String(api.open)}</span>}</Tooltip.Context>
        <Tooltip.Trigger>Trigger</Tooltip.Trigger>
        <Tooltip.Positioner>
          <Tooltip.Content>Tip</Tooltip.Content>
        </Tooltip.Positioner>
      </Tooltip.Root>
    </div>
  )
}
