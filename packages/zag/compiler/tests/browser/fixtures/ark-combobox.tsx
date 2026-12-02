import { Combobox, createListCollection } from "@ark-ui/react/combobox"
import { LocaleProvider } from "@ark-ui/react/locale"
import { Portal } from "@ark-ui/react/portal"
import { useMemo, useState, type ComponentProps } from "react"

import type { FixtureProps } from "../harness.tsx"
import { allPainters, filterPainters, type Painter } from "./combobox.tsx"

export type ArkComboboxFixtureProps = FixtureProps &
  Omit<ComponentProps<typeof Combobox.Root<Painter>>, "id" | "children" | "collection"> & {
    locale?: string
    portalled?: boolean
    filter?: boolean
  }

export default function ArkComboboxFixture({
  log,
  locale = "en-US",
  portalled = false,
  filter = true,
  ...props
}: ArkComboboxFixtureProps) {
  const [items, setItems] = useState(allPainters)
  const collection = useMemo(() => createListCollection({ items }), [items])
  const layer = (
    <Combobox.Positioner>
      <Combobox.Content>
        <Combobox.Empty>No painters</Combobox.Empty>
        <Combobox.List>
          {items.map((item) => (
            <Combobox.Item key={item.value} item={item}>
              <Combobox.ItemText>{item.label}</Combobox.ItemText>
              <Combobox.ItemIndicator>✓</Combobox.ItemIndicator>
            </Combobox.Item>
          ))}
        </Combobox.List>
      </Combobox.Content>
    </Combobox.Positioner>
  )
  return (
    <LocaleProvider locale={locale}>
      <button type="button">Outside</button>
      <Combobox.Root
        id="combobox"
        collection={collection}
        name="painter"
        onValueChange={(details) => log("onValueChange", details)}
        onInputValueChange={(details) => {
          log("onInputValueChange", details)
          if (filter) setItems(filterPainters(details.inputValue))
        }}
        onHighlightChange={(details) => log("onHighlightChange", details)}
        onOpenChange={(details) => log("onOpenChange", details)}
        onSelect={(details) => log("onSelect", details)}
        onInteractOutside={(event) => log("onInteractOutside", event.type)}
        {...props}
      >
        <Combobox.Label>Painter</Combobox.Label>
        <Combobox.Control>
          <Combobox.Input />
          <Combobox.Trigger>▾</Combobox.Trigger>
          <Combobox.ClearTrigger>✕</Combobox.ClearTrigger>
        </Combobox.Control>
        {portalled ? <Portal>{layer}</Portal> : layer}
        <Combobox.Context>
          {(api) => (
            <>
              <button type="button" onClick={() => api.setValue(["goya"])}>
                Set Goya
              </button>
              <button type="button" onClick={() => api.selectValue("bruegel")}>
                Select Bruegel
              </button>
              <button type="button" onClick={() => api.setInputValue("Ver")}>
                Set input
              </button>
              <button type="button" onClick={() => api.setOpen(true)}>
                Set open
              </button>
              <span data-testid="api-value">{JSON.stringify(api.value)}</span>
              <span data-testid="api-input">{JSON.stringify(api.inputValue)}</span>
              <span data-testid="api-open">{String(api.open)}</span>
              <span data-testid="api-highlighted">{String(api.highlightedValue)}</span>
            </>
          )}
        </Combobox.Context>
      </Combobox.Root>
    </LocaleProvider>
  )
}
