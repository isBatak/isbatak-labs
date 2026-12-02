import * as dialog from "@zag-js/dialog"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"

import type { FixtureProps, Log } from "../harness.tsx"

export type DialogFixtureProps = FixtureProps &
  Omit<Partial<dialog.Props>, "id"> & {
    portalled?: boolean
    nested?: boolean
    multipleTriggers?: boolean
  }

function NestedDialog({ log }: { log: Log }) {
  const service = useMachine(dialog.machine, {
    id: "nested",
    onOpenChange: (details) => log("nested onOpenChange", details),
  })
  const api = dialog.connect(service, normalizeProps)
  return (
    <>
      <button {...api.getTriggerProps()}>Open nested</button>
      <div {...api.getBackdropProps()} />
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <h3 {...api.getTitleProps()}>Nested</h3>
          <button {...api.getCloseTriggerProps()} aria-label="close nested">
            Close nested
          </button>
        </div>
      </div>
    </>
  )
}

export default function DialogFixture({
  log,
  portalled = false,
  nested = false,
  multipleTriggers = false,
  ...props
}: DialogFixtureProps) {
  const service = useMachine(dialog.machine, {
    id: "dialog",
    onOpenChange: (details) => log("onOpenChange", details),
    onTriggerValueChange: (details) => log("onTriggerValueChange", details),
    onEscapeKeyDown: (event) => log("onEscapeKeyDown", event.key),
    onPointerDownOutside: (event) => log("onPointerDownOutside", event.type),
    onFocusOutside: (event) => log("onFocusOutside", event.type),
    onInteractOutside: (event) => log("onInteractOutside", event.type),
    ...props,
  })
  const api = dialog.connect(service, normalizeProps)
  const layer = (
    <>
      <div {...api.getBackdropProps()} />
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <h2 {...api.getTitleProps()}>Title</h2>
          <p {...api.getDescriptionProps()}>Description</p>
          <span data-testid="trigger-value">{String(api.triggerValue)}</span>
          <input aria-label="Name" />
          {nested ? <NestedDialog log={log} /> : null}
          <button {...api.getCloseTriggerProps()} aria-label="close">
            Close
          </button>
        </div>
      </div>
    </>
  )
  return (
    <div>
      <button type="button">Outside</button>
      {multipleTriggers ? (
        <>
          <button {...api.getTriggerProps({ value: "a" })}>Open a</button>
          <button {...api.getTriggerProps({ value: "b" })}>Open b</button>
        </>
      ) : (
        <button {...api.getTriggerProps()}>Open</button>
      )}
      <button type="button" onClick={() => api.setOpen(true)}>
        Set open
      </button>
      <span data-testid="api-open">{String(api.open)}</span>
      {portalled ? <Portal>{layer}</Portal> : layer}
    </div>
  )
}
