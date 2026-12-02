import { Dialog } from "@ark-ui/react/dialog"
import { LocaleProvider } from "@ark-ui/react/locale"
import { Portal } from "@ark-ui/react/portal"
import type { ComponentProps } from "react"

import type { FixtureProps, Log } from "../harness.tsx"

export type ArkDialogFixtureProps = FixtureProps &
  Omit<ComponentProps<typeof Dialog.Root>, "id" | "children"> & {
    locale?: string
    portalled?: boolean
    nested?: boolean
  }

function NestedDialog({ log }: { log: Log }) {
  return (
    <Dialog.Root id="nested" onOpenChange={(details) => log("nested onOpenChange", details)}>
      <Dialog.Trigger>Open nested</Dialog.Trigger>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.Title>Nested</Dialog.Title>
          <Dialog.CloseTrigger aria-label="close nested">Close nested</Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  )
}

export default function ArkDialogFixture({
  log,
  locale = "en-US",
  portalled = false,
  nested = false,
  ...props
}: ArkDialogFixtureProps) {
  const layer = (
    <>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.Title>Title</Dialog.Title>
          <Dialog.Description>Description</Dialog.Description>
          <input aria-label="Name" />
          {nested ? <NestedDialog log={log} /> : null}
          <Dialog.CloseTrigger aria-label="close">Close</Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Positioner>
    </>
  )
  return (
    <LocaleProvider locale={locale}>
      <div>
        <Dialog.Root
          id="dialog"
          onOpenChange={(details) => log("onOpenChange", details)}
          onEscapeKeyDown={(event) => log("onEscapeKeyDown", event.key)}
          onPointerDownOutside={(event) => log("onPointerDownOutside", event.type)}
          onFocusOutside={(event) => log("onFocusOutside", event.type)}
          onInteractOutside={(event) => log("onInteractOutside", event.type)}
          {...props}
        >
          <button type="button">Outside</button>
          <Dialog.Trigger>Open</Dialog.Trigger>
          <Dialog.Context>{(api) => <span data-testid="api-open">{String(api.open)}</span>}</Dialog.Context>
          {portalled ? <Portal>{layer}</Portal> : layer}
        </Dialog.Root>
      </div>
    </LocaleProvider>
  )
}
