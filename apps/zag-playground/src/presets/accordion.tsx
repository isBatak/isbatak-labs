import * as accordion from "@zag-js/accordion"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"

export function Accordion() {
  const service = useMachine(accordion.machine, {
    id: useId(),
    multiple: true,
    collapsible: true,
    onValueChange: (details) => console.log("onValueChange", details),
  })
  const api = accordion.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <div {...api.getItemProps({ value: "goya" })}>
        <h3 {...api.getItemHeaderProps({ value: "goya" })}>
          <button {...api.getItemTriggerProps({ value: "goya" })}>Goya</button>
        </h3>
        <div {...api.getItemContentProps({ value: "goya" })}>The Third of May 1808</div>
      </div>
      <div {...api.getItemProps({ value: "bosch" })}>
        <h3 {...api.getItemHeaderProps({ value: "bosch" })}>
          <button {...api.getItemTriggerProps({ value: "bosch" })}>Bosch</button>
        </h3>
        <div {...api.getItemContentProps({ value: "bosch" })}>The Haywain Triptych</div>
      </div>
    </div>
  )
}
