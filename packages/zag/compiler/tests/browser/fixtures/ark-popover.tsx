import { LocaleProvider } from "@ark-ui/react/locale"
import { Popover } from "@ark-ui/react/popover"
import { Portal } from "@ark-ui/react/portal"
import type { ComponentProps } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkPopoverFixtureProps = FixtureProps &
  Omit<ComponentProps<typeof Popover.Root>, "id" | "children"> & {
    locale?: string
    portalled?: boolean
  }

export default function ArkPopoverFixture({
  log,
  locale = "en-US",
  portalled = false,
  ...props
}: ArkPopoverFixtureProps) {
  const positioner = (
    <Popover.Positioner>
      <Popover.Arrow>
        <Popover.ArrowTip />
      </Popover.Arrow>
      <Popover.Content>
        <Popover.Title>Title</Popover.Title>
        <Popover.Description>Description</Popover.Description>
        <input aria-label="Name" />
        <Popover.CloseTrigger>Close</Popover.CloseTrigger>
      </Popover.Content>
    </Popover.Positioner>
  )
  return (
    <LocaleProvider locale={locale}>
      <div style={{ padding: "240px" }}>
        <Popover.Root
          id="popover"
          onOpenChange={(details) => log("onOpenChange", details)}
          onEscapeKeyDown={(event) => log("onEscapeKeyDown", event.key)}
          onPointerDownOutside={(event) => log("onPointerDownOutside", event.type)}
          onFocusOutside={(event) => log("onFocusOutside", event.type)}
          onInteractOutside={(event) => log("onInteractOutside", event.type)}
          {...props}
        >
          <button type="button">Outside</button>
          <Popover.Trigger>
            Open
            <Popover.Indicator />
          </Popover.Trigger>
          <Popover.Context>{(api) => <span data-testid="api-open">{String(api.open)}</span>}</Popover.Context>
          {portalled ? <Portal>{positioner}</Portal> : positioner}
        </Popover.Root>
      </div>
    </LocaleProvider>
  )
}
