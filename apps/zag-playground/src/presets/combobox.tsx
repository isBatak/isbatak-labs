import * as combobox from "@zag-js/combobox"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, useMemo, useState } from "react"

const painters = [
  { label: "Bosch", value: "bosch" },
  { label: "Bruegel", value: "bruegel" },
  { label: "Goya", value: "goya" },
  { label: "Vermeer", value: "vermeer" },
]

export function Combobox() {
  const [items, setItems] = useState(painters)
  const collection = useMemo(() => combobox.collection({ items }), [items])
  const service = useMachine(combobox.machine, {
    id: useId(),
    collection,
    placeholder: "Any painter",
    onInputValueChange: ({ inputValue }) => {
      setItems(painters.filter((painter) => painter.label.toLowerCase().includes(inputValue.toLowerCase())))
    },
    onValueChange: (details) => console.log("onValueChange", details),
  })
  const api = combobox.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>Painter</label>
      <div {...api.getControlProps()}>
        <input {...api.getInputProps()} />
        <button {...api.getTriggerProps()}>▾</button>
      </div>
      <Portal>
        <div {...api.getPositionerProps()}>
          <ul {...api.getContentProps()}>
            {items.map((item) => (
              <li key={item.value} {...api.getItemProps({ item })}>
                {item.label}
              </li>
            ))}
          </ul>
        </div>
      </Portal>
    </div>
  )
}
