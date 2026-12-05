import * as toggleGroup from "@zag-js/toggle-group"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"

export function ToggleGroup() {
  const service = useMachine(toggleGroup.machine, {
    id: useId(),
    defaultValue: ["grid"],
    onValueChange: (details) => console.log("onValueChange", details),
  })
  const api = toggleGroup.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()} aria-label="Layout">
      <button {...api.getItemProps({ value: "grid" })}>Grid</button>
      <button {...api.getItemProps({ value: "list" })}>List</button>
    </div>
  )
}
