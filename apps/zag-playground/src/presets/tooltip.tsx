import * as tooltip from "@zag-js/tooltip"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId } from "react"

export function Tooltip() {
  const service = useMachine(tooltip.machine, {
    id: useId(),
    openDelay: 400,
    closeDelay: 150,
    onOpenChange: (details) => console.log("onOpenChange", details),
  })
  const api = tooltip.connect(service, normalizeProps)
  return (
    <>
      <button {...api.getTriggerProps()}>Girl with a Pearl Earring</button>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getArrowProps()}>
            <div {...api.getArrowTipProps()} />
          </div>
          <div {...api.getContentProps()}>Johannes Vermeer, around 1665</div>
        </div>
      </Portal>
    </>
  )
}
