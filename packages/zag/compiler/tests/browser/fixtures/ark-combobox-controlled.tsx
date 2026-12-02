import { Combobox, createListCollection } from "@ark-ui/react/combobox"
import { useMemo, useState } from "react"

import type { FixtureProps } from "../harness.tsx"
import { allPainters, filterPainters } from "./combobox.tsx"

export type ArkControlledComboboxFixtureProps = FixtureProps & {
  initialValue: string[]
  initialInputValue: string
  initialOpen: boolean
  follow: boolean
}

export default function ArkControlledComboboxFixture({
  log,
  initialValue,
  initialInputValue,
  initialOpen,
  follow,
}: ArkControlledComboboxFixtureProps) {
  const [value, setValue] = useState(initialValue)
  const [inputValue, setInputValue] = useState(initialInputValue)
  const [open, setOpen] = useState(initialOpen)
  const [items, setItems] = useState(allPainters)
  const collection = useMemo(() => createListCollection({ items }), [items])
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
      <Combobox.Root
        id="combobox"
        collection={collection}
        value={value}
        inputValue={inputValue}
        open={open}
        onValueChange={(details) => {
          log("onValueChange", details)
          if (follow) setValue(details.value)
        }}
        onInputValueChange={(details) => {
          log("onInputValueChange", details)
          if (follow) {
            setInputValue(details.inputValue)
            setItems(filterPainters(details.inputValue))
          }
        }}
        onOpenChange={(details) => {
          log("onOpenChange", details)
          if (follow) setOpen(details.open)
        }}
      >
        <Combobox.Label>Painter</Combobox.Label>
        <Combobox.Control>
          <Combobox.Input />
          <Combobox.Trigger>▾</Combobox.Trigger>
        </Combobox.Control>
        <Combobox.Positioner>
          <Combobox.Content>
            <Combobox.List>
              {items.map((item) => (
                <Combobox.Item key={item.value} item={item}>
                  {item.label}
                </Combobox.Item>
              ))}
            </Combobox.List>
          </Combobox.Content>
        </Combobox.Positioner>
      </Combobox.Root>
    </div>
  )
}
