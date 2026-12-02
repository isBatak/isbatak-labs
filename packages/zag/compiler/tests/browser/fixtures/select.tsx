import { normalizeProps, Portal, useMachine, type PropTypes } from "@zag-js/react"
import * as select from "@zag-js/select"

import type { FixtureProps } from "../harness.tsx"

export interface Painter {
  label: string
  value: string
  disabled?: boolean
}

export const painters = select.collection<Painter>({
  items: [
    { label: "Bosch", value: "bosch" },
    { label: "Bruegel", value: "bruegel" },
    { label: "Caravaggio", value: "caravaggio", disabled: true },
    { label: "Goya", value: "goya" },
    { label: "Vermeer", value: "vermeer" },
  ],
})

export const [bosch, bruegel, caravaggio, goya, vermeer] = painters.items as [
  Painter,
  Painter,
  Painter,
  Painter,
  Painter,
]

function Item({ api, item }: { api: select.Api<PropTypes, Painter>; item: Painter }) {
  return (
    <li {...api.getItemProps({ item })}>
      <span {...api.getItemTextProps({ item })}>{item.label}</span>
      <span {...api.getItemIndicatorProps({ item })}>✓</span>
    </li>
  )
}

export type SelectFixtureProps = FixtureProps &
  Omit<Partial<select.Props<Painter>>, "id" | "collection"> & {
    portalled?: boolean
  }

export default function SelectFixture({ log, portalled = false, ...props }: SelectFixtureProps) {
  const service = useMachine(select.machine, {
    id: "select",
    collection: painters,
    name: "painter",
    onValueChange: (details) => log("onValueChange", details),
    onHighlightChange: (details) => log("onHighlightChange", details),
    onOpenChange: (details) => log("onOpenChange", details),
    onSelect: (details) => log("onSelect", details),
    onInteractOutside: (event) => log("onInteractOutside", event.type),
    ...props,
  })
  const api = select.connect(service, normalizeProps)
  const layer = (
    <div {...api.getPositionerProps()}>
      <div {...api.getContentProps()}>
        <ul {...api.getListProps()}>
          <Item api={api} item={bosch} />
          <Item api={api} item={bruegel} />
          <Item api={api} item={caravaggio} />
          <Item api={api} item={goya} />
          <Item api={api} item={vermeer} />
        </ul>
      </div>
    </div>
  )
  return (
    <form
      onChange={(event) =>
        log("form change", event.nativeEvent.target instanceof HTMLSelectElement ? event.nativeEvent.target.name : null)
      }
    >
      <button type="button">Outside</button>
      <div {...api.getRootProps()}>
        <label {...api.getLabelProps()}>Painter</label>
        <div {...api.getControlProps()}>
          <button {...api.getTriggerProps()}>
            <span {...api.getValueTextProps()}>{api.valueAsString || "Pick a painter"}</span>
            <span {...api.getIndicatorProps()}>▾</span>
          </button>
          <button {...api.getClearTriggerProps()}>Clear</button>
        </div>
        <select {...api.getHiddenSelectProps()}>
          <option value="bosch">Bosch</option>
          <option value="bruegel">Bruegel</option>
          <option value="caravaggio" disabled>
            Caravaggio
          </option>
          <option value="goya">Goya</option>
          <option value="vermeer">Vermeer</option>
        </select>
        {portalled ? <Portal>{layer}</Portal> : layer}
      </div>
      <button type="button" onClick={() => api.setValue(["goya"])}>
        Set Goya
      </button>
      <button type="button" onClick={() => api.setOpen(true)}>
        Set open
      </button>
      <button type="button" onClick={() => api.clearValue()}>
        Clear all
      </button>
      <button type="reset">Reset</button>
      <span data-testid="api-value">{JSON.stringify(api.value)}</span>
      <span data-testid="api-open">{String(api.open)}</span>
      <span data-testid="api-highlighted">{String(api.highlightedValue)}</span>
    </form>
  )
}
