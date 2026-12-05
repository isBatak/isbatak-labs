import * as menu from "@zag-js/menu"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId } from "react"

export function Menu() {
  const service = useMachine(menu.machine, {
    id: useId(),
    onSelect: (details) => console.log("onSelect", details),
  })
  const api = menu.connect(service, normalizeProps)
  return (
    <>
      <button {...api.getTriggerProps()}>Actions</button>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <div {...api.getItemProps({ value: "edit" })}>Edit</div>
            <div {...api.getItemProps({ value: "duplicate" })}>Duplicate</div>
            <div {...api.getSeparatorProps()} />
            <div {...api.getItemProps({ value: "delete", disabled: true })}>Delete</div>
          </div>
        </div>
      </Portal>
    </>
  )
}
