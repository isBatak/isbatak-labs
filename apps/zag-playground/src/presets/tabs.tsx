import * as tabs from "@zag-js/tabs"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"

export function Tabs() {
  const service = useMachine(tabs.machine, {
    id: useId(),
    defaultValue: "bosch",
    onValueChange: (details) => console.log("onValueChange", details),
  })
  const api = tabs.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <div {...api.getListProps()}>
        <button {...api.getTriggerProps({ value: "bosch" })}>Bosch</button>
        <button {...api.getTriggerProps({ value: "bruegel" })}>Bruegel</button>
        <button {...api.getTriggerProps({ value: "vermeer", disabled: true })}>Vermeer</button>
        <div {...api.getIndicatorProps()} />
      </div>
      <div {...api.getContentProps({ value: "bosch" })}>The Garden of Earthly Delights</div>
      <div {...api.getContentProps({ value: "bruegel" })}>The Tower of Babel</div>
      <div {...api.getContentProps({ value: "vermeer" })}>The Milkmaid</div>
    </div>
  )
}
