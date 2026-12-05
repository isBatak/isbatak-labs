import * as zagSwitch from "@zag-js/switch"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"

export function Switch() {
  const service = useMachine(zagSwitch.machine, {
    id: useId(),
    onCheckedChange: (details) => console.log("onCheckedChange", details),
  })
  const api = zagSwitch.connect(service, normalizeProps)
  return (
    <label {...api.getRootProps()}>
      <span {...api.getControlProps()}>
        <span {...api.getThumbProps()} />
      </span>
      <span {...api.getLabelProps()}>Show frames</span>
      <input {...api.getHiddenInputProps()} />
    </label>
  )
}
