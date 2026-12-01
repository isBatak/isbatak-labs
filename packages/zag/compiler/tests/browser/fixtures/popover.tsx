import * as popover from "@zag-js/popover"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"

import type { FixtureProps } from "../harness.tsx"

export type PopoverFixtureProps = FixtureProps &
  Omit<Partial<popover.Props>, "id"> & {
    portalled?: boolean
  }

export default function PopoverFixture({ log, portalled = false, ...props }: PopoverFixtureProps) {
  const service = useMachine(popover.machine, {
    id: "popover",
    onOpenChange: (details) => log("onOpenChange", details),
    onEscapeKeyDown: (event) => log("onEscapeKeyDown", event.key),
    onPointerDownOutside: (event) => log("onPointerDownOutside", event.type),
    onFocusOutside: (event) => log("onFocusOutside", event.type),
    onInteractOutside: (event) => log("onInteractOutside", event.type),
    ...props,
  })
  const api = popover.connect(service, normalizeProps)
  const positioner = (
    <div {...api.getPositionerProps()}>
      <div {...api.getArrowProps()}>
        <div {...api.getArrowTipProps()} />
      </div>
      <div {...api.getContentProps()}>
        <h2 {...api.getTitleProps()}>Title</h2>
        <p {...api.getDescriptionProps()}>Description</p>
        <input aria-label="Name" />
        <button {...api.getCloseTriggerProps()}>Close</button>
      </div>
    </div>
  )
  return (
    <div style={{ padding: "240px" }}>
      <button type="button">Outside</button>
      <button {...api.getTriggerProps()}>
        Open
        <span {...api.getIndicatorProps()} />
      </button>
      <span data-testid="api-open">{String(api.open)}</span>
      {portalled ? <Portal>{positioner}</Portal> : positioner}
    </div>
  )
}
