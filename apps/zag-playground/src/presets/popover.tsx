import * as popover from "@zag-js/popover"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId } from "react"

export function Popover() {
  const service = useMachine(popover.machine, {
    id: useId(),
    onOpenChange: (details) => console.log("onOpenChange", details),
  })
  const api = popover.connect(service, normalizeProps)
  return (
    <>
      <button {...api.getTriggerProps()}>Details</button>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getArrowProps()}>
            <div {...api.getArrowTipProps()} />
          </div>
          <div {...api.getContentProps()}>
            <h2 {...api.getTitleProps()}>The Hunters in the Snow</h2>
            <p {...api.getDescriptionProps()}>Pieter Bruegel the Elder, 1565.</p>
            <button {...api.getCloseTriggerProps()}>Close</button>
          </div>
        </div>
      </Portal>
    </>
  )
}
