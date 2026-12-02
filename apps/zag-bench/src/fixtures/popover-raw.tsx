import * as popover from "@zag-js/popover"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId } from "react"

import type { FixtureProps } from "./types.ts"

function PopoverInstance({ onEvent }: Pick<FixtureProps, "onEvent">) {
  const service = useMachine(popover.machine, {
    id: useId(),
    onOpenChange: () => onEvent("popover.onOpenChange"),
    onEscapeKeyDown: () => onEvent("popover.onEscapeKeyDown"),
    onInteractOutside: () => onEvent("popover.onInteractOutside"),
  })
  const api = popover.connect(service, normalizeProps)
  return (
    <div>
      <button {...api.getTriggerProps()}>
        Edit
        <span {...api.getIndicatorProps()} />
      </button>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getArrowProps()}>
            <div {...api.getArrowTipProps()} />
          </div>
          <div {...api.getContentProps()}>
            <h2 {...api.getTitleProps()}>Edit row</h2>
            <p {...api.getDescriptionProps()}>Rename the row and save.</p>
            <input aria-label="Name" />
            <button {...api.getCloseTriggerProps()}>Close</button>
          </div>
        </div>
      </Portal>
    </div>
  )
}

export default function PopoverRawFixture({ count, onEvent }: FixtureProps) {
  return (
    <div data-fixture="popover-raw">
      <button type="button">Outside</button>
      {Array.from({ length: count }, (_, index) => (
        <PopoverInstance key={index} onEvent={onEvent} />
      ))}
    </div>
  )
}
