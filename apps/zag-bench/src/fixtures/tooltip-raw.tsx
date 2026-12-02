import { normalizeProps, useMachine } from "@zag-js/react"
import * as tooltip from "@zag-js/tooltip"
import { useId } from "react"

import type { FixtureProps } from "./types.ts"

function TooltipInstance({ index, onEvent }: Pick<FixtureProps, "onEvent"> & { index: number }) {
  const service = useMachine(tooltip.machine, {
    id: useId(),
    onOpenChange: () => onEvent("tooltip.onOpenChange"),
  })
  const api = tooltip.connect(service, normalizeProps)
  return (
    <div>
      <button {...api.getTriggerProps()}>Row {index + 1}</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getArrowProps()}>
          <div {...api.getArrowTipProps()} />
        </div>
        <div {...api.getContentProps()}>Details for row {index + 1}</div>
      </div>
    </div>
  )
}

export default function TooltipRawFixture({ count, onEvent }: FixtureProps) {
  return (
    <div data-fixture="tooltip-raw" style={{ display: "flex", flexWrap: "wrap", gap: "24px", padding: "40px" }}>
      <button type="button">Outside</button>
      {Array.from({ length: count }, (_, index) => (
        <TooltipInstance key={index} index={index} onEvent={onEvent} />
      ))}
    </div>
  )
}
