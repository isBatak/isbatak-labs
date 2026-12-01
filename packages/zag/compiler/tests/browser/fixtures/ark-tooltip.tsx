import { LocaleProvider } from "@ark-ui/react/locale"
import { Tooltip } from "@ark-ui/react/tooltip"
import type { ComponentProps } from "react"

import type { FixtureProps } from "../harness.tsx"

type TooltipOptions = Omit<ComponentProps<typeof Tooltip.Root>, "id" | "children">

export type ArkTooltipFixtureProps = FixtureProps &
  TooltipOptions & {
    locale?: string
  }

interface ArkTooltipItemProps extends FixtureProps, TooltipOptions {
  id: string
  label: string
}

function ArkTooltipItem({ log, id, label, ...props }: ArkTooltipItemProps) {
  return (
    <div>
      <Tooltip.Root id={id} onOpenChange={(details) => log(`${label} onOpenChange`, details)} {...props}>
        <Tooltip.Trigger>{label}</Tooltip.Trigger>
        <Tooltip.Context>{(api) => <span data-testid={`${id}-open`}>{String(api.open)}</span>}</Tooltip.Context>
        <Tooltip.Positioner>
          <Tooltip.Arrow>
            <Tooltip.ArrowTip />
          </Tooltip.Arrow>
          <Tooltip.Content>{label} tip</Tooltip.Content>
        </Tooltip.Positioner>
      </Tooltip.Root>
    </div>
  )
}

export default function ArkTooltipFixture({ log, locale = "en-US", ...props }: ArkTooltipFixtureProps) {
  return (
    <LocaleProvider locale={locale}>
      <div style={{ display: "flex", gap: "60px", padding: "40px" }}>
        <button type="button">Outside</button>
        <ArkTooltipItem log={log} id="tooltip-a" label="First" {...props} />
        <ArkTooltipItem log={log} id="tooltip-b" label="Second" {...props} />
      </div>
    </LocaleProvider>
  )
}
