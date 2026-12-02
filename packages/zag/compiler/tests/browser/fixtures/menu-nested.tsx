import * as menu from "@zag-js/menu"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useEffect } from "react"

import type { FixtureProps } from "../harness.tsx"

export type NestedMenuFixtureProps = FixtureProps & {
  loopFocus?: boolean
}

export default function NestedMenuFixture({ log, loopFocus }: NestedMenuFixtureProps) {
  const service = useMachine(menu.machine, {
    id: "root",
    loopFocus,
    onSelect: (details) => log("root onSelect", details),
    onOpenChange: (details) => log("root onOpenChange", details),
    onHighlightChange: (details) => log("root onHighlightChange", details),
  })
  const api = menu.connect(service, normalizeProps)

  const schoolService = useMachine(menu.machine, {
    id: "school",
    loopFocus,
    onSelect: (details) => log("school onSelect", details),
    onOpenChange: (details) => log("school onOpenChange", details),
    onHighlightChange: (details) => log("school onHighlightChange", details),
  })
  const schoolApi = menu.connect(schoolService, normalizeProps)

  const eraService = useMachine(menu.machine, {
    id: "era",
    onSelect: (details) => log("era onSelect", details),
    onOpenChange: (details) => log("era onOpenChange", details),
    onHighlightChange: (details) => log("era onHighlightChange", details),
  })
  const eraApi = menu.connect(eraService, normalizeProps)

  useEffect(() => {
    api.setChild(schoolService)
    schoolApi.setParent(service)
    schoolApi.setChild(eraService)
    eraApi.setParent(schoolService)
  }, [])

  return (
    <div>
      <button type="button">Outside</button>
      <button {...api.getTriggerProps()}>Paintings</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <div {...api.getItemProps({ value: "bosch" })}>Bosch</div>
          <div {...api.getTriggerItemProps(schoolApi)}>Schools</div>
          <div {...api.getItemProps({ value: "vermeer" })}>Vermeer</div>
        </div>
      </div>
      <div {...schoolApi.getPositionerProps()}>
        <div {...schoolApi.getContentProps()}>
          <div {...schoolApi.getItemProps({ value: "baroque" })}>Baroque</div>
          <div {...schoolApi.getTriggerItemProps(eraApi)}>Eras</div>
          <div {...schoolApi.getItemProps({ value: "romantic" })}>Romantic</div>
        </div>
      </div>
      <div {...eraApi.getPositionerProps()}>
        <div {...eraApi.getContentProps()}>
          <div {...eraApi.getItemProps({ value: "golden-age" })}>Golden Age</div>
          <div {...eraApi.getItemProps({ value: "renaissance" })}>Renaissance</div>
        </div>
      </div>
      <span data-testid="root-open">{String(api.open)}</span>
      <span data-testid="school-open">{String(schoolApi.open)}</span>
      <span data-testid="era-open">{String(eraApi.open)}</span>
    </div>
  )
}
