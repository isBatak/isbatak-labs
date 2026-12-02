import { normalizeProps, useMachine } from "@zag-js/react"
import * as tabs from "@zag-js/tabs"

export function App() {
  const service = useMachine(tabs.machine, { id: "tabs", defaultValue: "a" })
  const api = tabs.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <div {...api.getListProps()}>
        <button {...api.getTriggerProps({ value: "a" })}>A</button>
        <button {...api.getTriggerProps({ value: "b" })}>B</button>
        <button {...api.getTriggerProps({ value: "c" })}>C</button>
      </div>
      <div {...api.getContentProps({ value: "a" })}>Panel A</div>
      <div {...api.getContentProps({ value: "b" })}>Panel B</div>
      <div {...api.getContentProps({ value: "c" })}>Panel C</div>
    </div>
  )
}
