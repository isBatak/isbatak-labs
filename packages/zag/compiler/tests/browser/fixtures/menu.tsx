import * as menu from "@zag-js/menu"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type MenuFixtureProps = FixtureProps &
  Omit<Partial<menu.Props>, "id"> & {
    portalled?: boolean
    contextMenu?: boolean
  }

export default function MenuFixture({ log, portalled = false, contextMenu = false, ...props }: MenuFixtureProps) {
  const [framed, setFramed] = useState(false)
  const [school, setSchool] = useState("baroque")
  const service = useMachine(menu.machine, {
    id: "menu",
    onSelect: (details) => log("onSelect", details),
    onOpenChange: (details) => log("onOpenChange", details),
    onHighlightChange: (details) => log("onHighlightChange", details),
    onInteractOutside: (event) => log("onInteractOutside", event.type),
    onEscapeKeyDown: (event) => log("onEscapeKeyDown", event.type),
    ...props,
  })
  const api = menu.connect(service, normalizeProps)
  const framedOption = {
    type: "checkbox" as const,
    value: "framed",
    checked: framed,
    onCheckedChange: (checked: boolean) => {
      log("framed", checked)
      setFramed(checked)
    },
  }
  const baroque = {
    type: "radio" as const,
    value: "baroque",
    checked: school === "baroque",
    onCheckedChange: () => {
      log("school", "baroque")
      setSchool("baroque")
    },
  }
  const romantic = {
    type: "radio" as const,
    value: "romantic",
    checked: school === "romantic",
    onCheckedChange: () => {
      log("school", "romantic")
      setSchool("romantic")
    },
  }
  const layer = (
    <div {...api.getPositionerProps()}>
      <div {...api.getArrowProps()}>
        <div {...api.getArrowTipProps()} />
      </div>
      <div {...api.getContentProps()}>
        <div {...api.getItemProps({ value: "bosch" })}>Bosch</div>
        <div {...api.getItemProps({ value: "bruegel", disabled: true })}>Bruegel</div>
        <div {...api.getItemProps({ value: "goya", closeOnSelect: false })}>Goya</div>
        <div {...api.getItemProps({ value: "vermeer" })}>Vermeer</div>
        <div {...api.getSeparatorProps()} />
        <div {...api.getItemGroupProps({ id: "options" })}>
          <span {...api.getItemGroupLabelProps({ htmlFor: "options" })}>Options</span>
          <div {...api.getOptionItemProps(framedOption)}>
            <span {...api.getItemIndicatorProps(framedOption)}>✓</span>
            <span {...api.getItemTextProps(framedOption)}>Framed</span>
          </div>
          <div {...api.getOptionItemProps(baroque)}>
            <span {...api.getItemIndicatorProps(baroque)}>•</span>
            <span {...api.getItemTextProps(baroque)}>Baroque</span>
          </div>
          <div {...api.getOptionItemProps(romantic)}>
            <span {...api.getItemIndicatorProps(romantic)}>•</span>
            <span {...api.getItemTextProps(romantic)}>Romantic</span>
          </div>
        </div>
      </div>
    </div>
  )
  return (
    <div>
      <button type="button">Outside</button>
      {contextMenu ? (
        <div {...api.getContextTriggerProps()}>Canvas</div>
      ) : (
        <button {...api.getTriggerProps()}>
          Paintings <span {...api.getIndicatorProps()}>▾</span>
        </button>
      )}
      {portalled ? <Portal>{layer}</Portal> : layer}
      <button type="button" onClick={() => api.setOpen(true)}>
        Set open
      </button>
      <button type="button" onClick={() => api.setOpen(false)}>
        Set closed
      </button>
      <button type="button" onClick={() => api.setHighlightedValue("vermeer")}>
        Highlight Vermeer
      </button>
      <span data-testid="api-open">{String(api.open)}</span>
      <span data-testid="api-highlighted">{String(api.highlightedValue)}</span>
    </div>
  )
}
