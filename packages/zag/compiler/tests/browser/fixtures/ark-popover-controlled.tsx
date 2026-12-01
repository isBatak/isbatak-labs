import { Popover } from "@ark-ui/react/popover"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkControlledPopoverFixtureProps = FixtureProps & {
  initialOpen: boolean
  follow: boolean
}

export default function ArkControlledPopoverFixture({ log, initialOpen, follow }: ArkControlledPopoverFixtureProps) {
  const [open, setOpen] = useState(initialOpen)
  return (
    <div>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        Parent toggle
      </button>
      <span data-testid="parent-open">{String(open)}</span>
      <Popover.Root
        id="popover"
        open={open}
        onOpenChange={(details) => {
          log("onOpenChange", details)
          if (follow) setOpen(details.open)
        }}
      >
        <Popover.Context>{(api) => <span data-testid="api-open">{String(api.open)}</span>}</Popover.Context>
        <Popover.Trigger>Open</Popover.Trigger>
        <Popover.Positioner>
          <Popover.Content>
            <Popover.CloseTrigger>Close</Popover.CloseTrigger>
          </Popover.Content>
        </Popover.Positioner>
      </Popover.Root>
    </div>
  )
}
