import { normalizeProps, useMachine } from "@zag-js/react"
import * as tooltip from "@zag-js/tooltip"

import type { FixtureProps } from "../harness.tsx"

type TooltipOptions = Omit<Partial<tooltip.Props>, "id">

export type TooltipFixtureProps = FixtureProps & TooltipOptions

interface TooltipItemProps extends FixtureProps, TooltipOptions {
  id: string
  label: string
}

function TooltipItem({ log, id, label, ...props }: TooltipItemProps) {
  const service = useMachine(tooltip.machine, {
    id,
    onOpenChange: (details) => log(`${label} onOpenChange`, details),
    ...props,
  })
  const api = tooltip.connect(service, normalizeProps)
  return (
    <div>
      <button {...api.getTriggerProps()}>{label}</button>
      <span data-testid={`${id}-open`}>{String(api.open)}</span>
      <div {...api.getPositionerProps()}>
        <div {...api.getArrowProps()}>
          <div {...api.getArrowTipProps()} />
        </div>
        <div {...api.getContentProps()}>{label} tip</div>
      </div>
    </div>
  )
}

export default function TooltipFixture({ log, ...props }: TooltipFixtureProps) {
  return (
    <div style={{ display: "flex", gap: "60px", padding: "40px" }}>
      <button type="button">Outside</button>
      <TooltipItem log={log} id="tooltip-a" label="First" {...props} />
      <TooltipItem log={log} id="tooltip-b" label="Second" {...props} />
    </div>
  )
}
