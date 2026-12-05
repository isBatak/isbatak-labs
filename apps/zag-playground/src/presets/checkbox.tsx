import * as checkbox from "@zag-js/checkbox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"

export function Checkbox() {
  const service = useMachine(checkbox.machine, {
    id: useId(),
    defaultChecked: true,
    onCheckedChange: (details) => console.log("onCheckedChange", details),
  })
  const api = checkbox.connect(service, normalizeProps)
  return (
    <label {...api.getRootProps()}>
      <div {...api.getControlProps()}>
        <span {...api.getIndicatorProps()}>✓</span>
      </div>
      <span {...api.getLabelProps()}>Show the painter</span>
      <input {...api.getHiddenInputProps()} />
    </label>
  )
}
