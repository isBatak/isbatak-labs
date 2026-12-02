import * as combobox from "@zag-js/combobox"
import { normalizeProps, Portal, useMachine, type PropTypes } from "@zag-js/react"
import { useMemo, useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export interface Painter {
  label: string
  value: string
  disabled?: boolean
}

export const allPainters: Painter[] = [
  { label: "Bosch", value: "bosch" },
  { label: "Bruegel", value: "bruegel" },
  { label: "Caravaggio", value: "caravaggio", disabled: true },
  { label: "Goya", value: "goya" },
  { label: "Vermeer", value: "vermeer" },
]

export const filterPainters = (inputValue: string) =>
  allPainters.filter((painter) => painter.label.toLowerCase().includes(inputValue.toLowerCase()))

function Item({ api, item }: { api: combobox.Api<PropTypes, Painter>; item: Painter }) {
  return (
    <li {...api.getItemProps({ item })}>
      <span {...api.getItemTextProps({ item })}>{item.label}</span>
      <span {...api.getItemIndicatorProps({ item })}>✓</span>
    </li>
  )
}

export type ComboboxFixtureProps = FixtureProps &
  Omit<Partial<combobox.Props<Painter>>, "id" | "collection"> & {
    portalled?: boolean
    filter?: boolean
  }

export default function ComboboxFixture({ log, portalled = false, filter = true, ...props }: ComboboxFixtureProps) {
  const [items, setItems] = useState(allPainters)
  const collection = useMemo(() => combobox.collection({ items }), [items])
  const service = useMachine(combobox.machine, {
    id: "combobox",
    collection,
    name: "painter",
    onValueChange: (details) => log("onValueChange", details),
    onInputValueChange: (details) => {
      log("onInputValueChange", details)
      if (filter) setItems(filterPainters(details.inputValue))
    },
    onHighlightChange: (details) => log("onHighlightChange", details),
    onOpenChange: (details) => log("onOpenChange", details),
    onSelect: (details) => log("onSelect", details),
    onInteractOutside: (event) => log("onInteractOutside", event.type),
    ...props,
  })
  const api = combobox.connect(service, normalizeProps)
  const layer = (
    <div {...api.getPositionerProps()}>
      <div {...api.getContentProps()}>
        <ul {...api.getListProps()}>
          {items.length === 0 ? <li>No painters</li> : null}
          {items.map((item) => (
            <Item key={item.value} api={api} item={item} />
          ))}
        </ul>
      </div>
    </div>
  )
  return (
    <form>
      <button type="button">Outside</button>
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Painter</label>
        <div {...api.getControlProps()}>
          <input {...api.getInputProps()} />
          <button {...api.getTriggerProps()}>▾</button>
          <button {...api.getClearTriggerProps()}>✕</button>
        </div>
        {portalled ? <Portal>{layer}</Portal> : layer}
      </div>
      <button type="button" onClick={() => api.setValue(["goya"])}>
        Set Goya
      </button>
      <button type="button" onClick={() => api.setInputValue("Ver")}>
        Set input
      </button>
      <button type="button" onClick={() => api.setOpen(true)}>
        Set open
      </button>
      <button type="button" onClick={() => api.setHighlightValue("vermeer")}>
        Highlight Vermeer
      </button>
      <button type="button" onClick={() => api.clearValue()}>
        Clear all
      </button>
      <button type="button" onClick={() => api.selectValue("bruegel")}>
        Select Bruegel
      </button>
      <span data-testid="api-value">{JSON.stringify(api.value)}</span>
      <span data-testid="api-input">{JSON.stringify(api.inputValue)}</span>
      <span data-testid="api-open">{String(api.open)}</span>
      <span data-testid="api-focused">{String(api.focused)}</span>
      <span data-testid="api-highlighted">{String(api.highlightedValue)}</span>
    </form>
  )
}
