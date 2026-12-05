import * as select from "@zag-js/select"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, useMemo } from "react"

export function Select() {
  const collection = useMemo(
    () =>
      select.collection({
        items: [
          { label: "Bosch", value: "bosch" },
          { label: "Goya", value: "goya" },
          { label: "Vermeer", value: "vermeer" },
        ],
      }),
    [],
  )
  const service = useMachine(select.machine, {
    id: useId(),
    collection,
    defaultValue: ["bosch"],
    onValueChange: (details) => console.log("onValueChange", details),
  })
  const api = select.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>Painter</label>
      <div {...api.getControlProps()}>
        <button {...api.getTriggerProps()}>
          <span {...api.getValueTextProps()}>{api.valueAsString}</span>
        </button>
      </div>
      <Portal>
        <div {...api.getPositionerProps()}>
          <ul {...api.getContentProps()}>
            <li {...api.getItemProps({ item: { label: "Bosch", value: "bosch" } })}>Bosch</li>
            <li {...api.getItemProps({ item: { label: "Goya", value: "goya" } })}>Goya</li>
            <li {...api.getItemProps({ item: { label: "Vermeer", value: "vermeer" } })}>Vermeer</li>
          </ul>
        </div>
      </Portal>
    </div>
  )
}
