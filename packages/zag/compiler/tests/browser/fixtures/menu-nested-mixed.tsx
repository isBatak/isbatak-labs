import * as menu from "@zag-js/menu"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useEffect } from "react"

import type { FixtureProps, Log } from "../harness.tsx"

const useRuntimeMenu = (id: string, log: Log) => {
  "use no zag"
  const service = useMachine(menu.machine, {
    id,
    onSelect: (details) => log(`${id} onSelect`, details),
    onOpenChange: (details) => log(`${id} onOpenChange`, details),
    onHighlightChange: (details) => log(`${id} onHighlightChange`, details),
  })
  const api = menu.connect(service, normalizeProps)
  return { service, api }
}

export default function MixedNestedMenuFixture({ log }: FixtureProps) {
  const root = useRuntimeMenu("root", log)

  const schoolService = useMachine(menu.machine, {
    id: "school",
    onSelect: (details) => log("school onSelect", details),
    onOpenChange: (details) => log("school onOpenChange", details),
    onHighlightChange: (details) => log("school onHighlightChange", details),
  })
  const schoolApi = menu.connect(schoolService, normalizeProps)

  const era = useRuntimeMenu("era", log)

  useEffect(() => {
    root.api.setChild(schoolService)
    schoolApi.setParent(root.service)
    schoolApi.setChild(era.service)
    era.api.setParent(schoolService)
  }, [])

  return (
    <div>
      <button type="button">Outside</button>
      <button {...root.api.getTriggerProps()}>Paintings</button>
      <div {...root.api.getPositionerProps()}>
        <div {...root.api.getContentProps()}>
          <div {...root.api.getItemProps({ value: "bosch" })}>Bosch</div>
          <div {...root.api.getTriggerItemProps(schoolApi)}>Schools</div>
          <div {...root.api.getItemProps({ value: "vermeer" })}>Vermeer</div>
        </div>
      </div>
      <div {...schoolApi.getPositionerProps()}>
        <div {...schoolApi.getContentProps()}>
          <div {...schoolApi.getItemProps({ value: "baroque" })}>Baroque</div>
          <div {...schoolApi.getTriggerItemProps(era.api)}>Eras</div>
          <div {...schoolApi.getItemProps({ value: "romantic" })}>Romantic</div>
        </div>
      </div>
      <div {...era.api.getPositionerProps()}>
        <div {...era.api.getContentProps()}>
          <div {...era.api.getItemProps({ value: "golden-age" })}>Golden Age</div>
          <div {...era.api.getItemProps({ value: "renaissance" })}>Renaissance</div>
        </div>
      </div>
      <span data-testid="root-open">{String(root.api.open)}</span>
      <span data-testid="school-open">{String(schoolApi.open)}</span>
      <span data-testid="era-open">{String(era.api.open)}</span>
    </div>
  )
}
