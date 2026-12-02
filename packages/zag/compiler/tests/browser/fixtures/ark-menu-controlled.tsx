import { Menu } from "@ark-ui/react/menu"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkControlledMenuFixtureProps = FixtureProps & {
  initialOpen: boolean
  initialHighlighted: string | null
  follow: boolean
}

export default function ArkControlledMenuFixture({
  log,
  initialOpen,
  initialHighlighted,
  follow,
}: ArkControlledMenuFixtureProps) {
  const [open, setOpen] = useState(initialOpen)
  const [highlighted, setHighlighted] = useState(initialHighlighted)
  return (
    <div>
      <button type="button" onClick={() => setOpen((current) => !current)}>
        Parent toggle
      </button>
      <button type="button" onClick={() => setHighlighted("goya")}>
        Parent Goya
      </button>
      <Menu.Root
        id="menu"
        open={open}
        highlightedValue={highlighted}
        onOpenChange={(details) => {
          log("onOpenChange", details)
          if (follow) setOpen(details.open)
        }}
        onHighlightChange={(details) => {
          log("onHighlightChange", details)
          if (follow) setHighlighted(details.highlightedValue)
        }}
        onSelect={(details) => log("onSelect", details)}
      >
        <Menu.Trigger>Paintings</Menu.Trigger>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item value="bosch">Bosch</Menu.Item>
            <Menu.Item value="goya">Goya</Menu.Item>
            <Menu.Item value="vermeer">Vermeer</Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>
      <span data-testid="parent-open">{String(open)}</span>
    </div>
  )
}
