import * as collapsible from "@zag-js/collapsible"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"

export function Collapsible() {
  const service = useMachine(collapsible.machine, {
    id: useId(),
    onOpenChange: (details) => console.log("onOpenChange", details),
  })
  const api = collapsible.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <button {...api.getTriggerProps()}>The Night Watch</button>
      <div {...api.getContentProps()}>Rembrandt van Rijn, 1642.</div>
    </div>
  )
}
