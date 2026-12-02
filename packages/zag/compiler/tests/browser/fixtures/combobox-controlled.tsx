import * as combobox from "@zag-js/combobox"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useMemo, useState } from "react"

import type { FixtureProps } from "../harness.tsx"
import { allPainters, filterPainters } from "./combobox.tsx"

export type ControlledComboboxFixtureProps = FixtureProps & {
  initialValue: string[]
  initialInputValue: string
  initialOpen: boolean
  follow: boolean
}

export default function ControlledComboboxFixture({
  log,
  initialValue,
  initialInputValue,
  initialOpen,
  follow,
}: ControlledComboboxFixtureProps) {
  const [value, setValue] = useState(initialValue)
  const [inputValue, setInputValue] = useState(initialInputValue)
  const [open, setOpen] = useState(initialOpen)
  const [items, setItems] = useState(allPainters)
  const collection = useMemo(() => combobox.collection({ items }), [items])
  const service = useMachine(combobox.machine, {
    id: "combobox",
    collection,
    value,
    inputValue,
    open,
    onValueChange: (details) => {
      log("onValueChange", details)
      if (follow) setValue(details.value)
    },
    onInputValueChange: (details) => {
      log("onInputValueChange", details)
      if (follow) {
        setInputValue(details.inputValue)
        setItems(filterPainters(details.inputValue))
      }
    },
    onOpenChange: (details) => {
      log("onOpenChange", details)
      if (follow) setOpen(details.open)
    },
  })
  const api = combobox.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => setValue(["vermeer"])}>
        Parent Vermeer
      </button>
      <button type="button" onClick={() => setInputValue("Bo")}>
        Parent input
      </button>
      <button type="button" onClick={() => setOpen((current) => !current)}>
        Parent toggle
      </button>
      <span data-testid="parent-value">{JSON.stringify(value)}</span>
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Painter</label>
        <div {...api.getControlProps()}>
          <input {...api.getInputProps()} />
          <button {...api.getTriggerProps()}>▾</button>
        </div>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <ul {...api.getListProps()}>
              {items.map((item) => (
                <li key={item.value} {...api.getItemProps({ item })}>
                  {item.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
