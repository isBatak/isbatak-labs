import { LocaleProvider } from "@ark-ui/react/locale"
import { Portal } from "@ark-ui/react/portal"
import { Select } from "@ark-ui/react/select"
import type { ComponentProps } from "react"

import type { FixtureProps } from "../harness.tsx"
import { bosch, bruegel, caravaggio, goya, type Painter, painters, vermeer } from "./select.tsx"

export type ArkSelectFixtureProps = FixtureProps &
  Omit<ComponentProps<typeof Select.Root<Painter>>, "id" | "children" | "collection"> & {
    locale?: string
    portalled?: boolean
  }

function Item({ item }: { item: Painter }) {
  return (
    <Select.Item item={item}>
      <Select.ItemText>{item.label}</Select.ItemText>
      <Select.ItemIndicator>✓</Select.ItemIndicator>
    </Select.Item>
  )
}

export default function ArkSelectFixture({
  log,
  locale = "en-US",
  portalled = false,
  ...props
}: ArkSelectFixtureProps) {
  const layer = (
    <Select.Positioner>
      <Select.Content>
        <Select.List>
          <Item item={bosch} />
          <Item item={bruegel} />
          <Item item={caravaggio} />
          <Item item={goya} />
          <Item item={vermeer} />
        </Select.List>
      </Select.Content>
    </Select.Positioner>
  )
  return (
    <LocaleProvider locale={locale}>
      <form
        onChange={(event) =>
          log(
            "form change",
            event.nativeEvent.target instanceof HTMLSelectElement ? event.nativeEvent.target.name : null,
          )
        }
      >
        <button type="button">Outside</button>
        <Select.Root
          id="select"
          collection={painters}
          name="painter"
          onValueChange={(details) => log("onValueChange", details)}
          onHighlightChange={(details) => log("onHighlightChange", details)}
          onOpenChange={(details) => log("onOpenChange", details)}
          onSelect={(details) => log("onSelect", details)}
          onInteractOutside={(event) => log("onInteractOutside", event.type)}
          {...props}
        >
          <Select.Label>Painter</Select.Label>
          <Select.Control>
            <Select.Trigger>
              <Select.ValueText placeholder="Pick a painter" />
              <Select.Indicator>▾</Select.Indicator>
            </Select.Trigger>
            <Select.ClearTrigger>Clear</Select.ClearTrigger>
          </Select.Control>
          <Select.HiddenSelect />
          {portalled ? <Portal>{layer}</Portal> : layer}
          <Select.Context>
            {(api) => (
              <>
                <button type="button" onClick={() => api.setValue(["goya"])}>
                  Set Goya
                </button>
                <button type="button" onClick={() => api.setOpen(true)}>
                  Set open
                </button>
                <span data-testid="api-value">{JSON.stringify(api.value)}</span>
                <span data-testid="api-open">{String(api.open)}</span>
                <span data-testid="api-highlighted">{String(api.highlightedValue)}</span>
              </>
            )}
          </Select.Context>
        </Select.Root>
        <button type="reset">Reset</button>
      </form>
    </LocaleProvider>
  )
}
