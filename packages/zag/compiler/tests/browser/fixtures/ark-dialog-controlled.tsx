import { Dialog } from "@ark-ui/react/dialog"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkControlledDialogFixtureProps = FixtureProps & {
  initialOpen: boolean
  follow: boolean
}

export default function ArkControlledDialogFixture({ log, initialOpen, follow }: ArkControlledDialogFixtureProps) {
  const [open, setOpen] = useState(initialOpen)
  return (
    <div>
      <button type="button" onClick={() => setOpen((value) => !value)}>
        Parent toggle
      </button>
      <span data-testid="parent-open">{String(open)}</span>
      <Dialog.Root
        id="dialog"
        open={open}
        onOpenChange={(details) => {
          log("onOpenChange", details)
          if (follow) setOpen(details.open)
        }}
      >
        <Dialog.Context>{(api) => <span data-testid="api-open">{String(api.open)}</span>}</Dialog.Context>
        <Dialog.Trigger>Open</Dialog.Trigger>
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.CloseTrigger aria-label="close">Close</Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
    </div>
  )
}
