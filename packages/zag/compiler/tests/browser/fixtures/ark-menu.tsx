import { LocaleProvider } from "@ark-ui/react/locale"
import { Menu } from "@ark-ui/react/menu"
import { Portal } from "@ark-ui/react/portal"
import { type ComponentProps, useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkMenuFixtureProps = FixtureProps &
  Omit<ComponentProps<typeof Menu.Root>, "id" | "children"> & {
    locale?: string
    portalled?: boolean
    contextMenu?: boolean
  }

export default function ArkMenuFixture({
  log,
  locale = "en-US",
  portalled = false,
  contextMenu = false,
  ...props
}: ArkMenuFixtureProps) {
  const [framed, setFramed] = useState(false)
  const [school, setSchool] = useState("baroque")
  const layer = (
    <Menu.Positioner>
      <Menu.Arrow>
        <Menu.ArrowTip />
      </Menu.Arrow>
      <Menu.Content>
        <Menu.Item value="bosch">Bosch</Menu.Item>
        <Menu.Item value="bruegel" disabled>
          Bruegel
        </Menu.Item>
        <Menu.Item value="goya" closeOnSelect={false}>
          Goya
        </Menu.Item>
        <Menu.Item value="vermeer">Vermeer</Menu.Item>
        <Menu.Separator />
        <Menu.ItemGroup id="options">
          <Menu.ItemGroupLabel>Options</Menu.ItemGroupLabel>
          <Menu.CheckboxItem
            value="framed"
            checked={framed}
            onCheckedChange={(checked) => {
              log("framed", checked)
              setFramed(checked)
            }}
          >
            <Menu.ItemIndicator>✓</Menu.ItemIndicator>
            <Menu.ItemText>Framed</Menu.ItemText>
          </Menu.CheckboxItem>
        </Menu.ItemGroup>
        <Menu.RadioItemGroup
          id="school"
          value={school}
          onValueChange={(details) => {
            log("school", details.value)
            setSchool(details.value)
          }}
        >
          <Menu.ItemGroupLabel>School</Menu.ItemGroupLabel>
          <Menu.RadioItem value="baroque">
            <Menu.ItemIndicator>•</Menu.ItemIndicator>
            <Menu.ItemText>Baroque</Menu.ItemText>
          </Menu.RadioItem>
          <Menu.RadioItem value="romantic">
            <Menu.ItemIndicator>•</Menu.ItemIndicator>
            <Menu.ItemText>Romantic</Menu.ItemText>
          </Menu.RadioItem>
        </Menu.RadioItemGroup>
      </Menu.Content>
    </Menu.Positioner>
  )
  return (
    <LocaleProvider locale={locale}>
      <div>
        <button type="button">Outside</button>
        <Menu.Root
          id="menu"
          onSelect={(details) => log("onSelect", details)}
          onOpenChange={(details) => log("onOpenChange", details)}
          onHighlightChange={(details) => log("onHighlightChange", details)}
          onInteractOutside={(event) => log("onInteractOutside", event.type)}
          onEscapeKeyDown={(event) => log("onEscapeKeyDown", event.type)}
          {...props}
        >
          {contextMenu ? (
            <Menu.ContextTrigger>Canvas</Menu.ContextTrigger>
          ) : (
            <Menu.Trigger>
              Paintings <Menu.Indicator>▾</Menu.Indicator>
            </Menu.Trigger>
          )}
          {portalled ? <Portal>{layer}</Portal> : layer}
          <Menu.Context>
            {(api) => (
              <>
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
              </>
            )}
          </Menu.Context>
        </Menu.Root>
      </div>
    </LocaleProvider>
  )
}
