import * as dialog from "@zag-js/dialog"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId } from "react"

export function Dialog() {
  const service = useMachine(dialog.machine, {
    id: useId(),
    onOpenChange: (details) => console.log("onOpenChange", details),
  })
  const api = dialog.connect(service, normalizeProps)
  return (
    <>
      <button {...api.getTriggerProps()}>Open</button>
      {api.open ? (
        <Portal>
          <div {...api.getBackdropProps()} />
          <div {...api.getPositionerProps()}>
            <div {...api.getContentProps()}>
              <h2 {...api.getTitleProps()}>The Garden of Earthly Delights</h2>
              <p {...api.getDescriptionProps()}>Hieronymus Bosch, between 1490 and 1510.</p>
              <button {...api.getCloseTriggerProps()}>Close</button>
            </div>
          </div>
        </Portal>
      ) : null}
    </>
  )
}
