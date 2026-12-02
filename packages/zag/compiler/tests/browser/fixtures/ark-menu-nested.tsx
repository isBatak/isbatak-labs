import { Menu } from "@ark-ui/react/menu"
import { Portal } from "@ark-ui/react/portal"

import type { FixtureProps } from "../harness.tsx"

export type ArkNestedMenuFixtureProps = FixtureProps & {
  loopFocus?: boolean
  portalled?: boolean
}

export default function ArkNestedMenuFixture({ log, loopFocus, portalled = false }: ArkNestedMenuFixtureProps) {
  const eras = (
    <Menu.Positioner>
      <Menu.Content>
        <Menu.Item value="golden-age">Golden Age</Menu.Item>
        <Menu.Item value="renaissance">Renaissance</Menu.Item>
      </Menu.Content>
    </Menu.Positioner>
  )
  const schools = (
    <Menu.Positioner>
      <Menu.Content>
        <Menu.Item value="baroque">Baroque</Menu.Item>
        <Menu.Root
          id="era"
          onSelect={(details) => log("era onSelect", details)}
          onOpenChange={(details) => log("era onOpenChange", details)}
          onHighlightChange={(details) => log("era onHighlightChange", details)}
        >
          <Menu.TriggerItem>Eras</Menu.TriggerItem>
          {portalled ? <Portal>{eras}</Portal> : eras}
          <Menu.Context>{(api) => <span data-testid="era-open">{String(api.open)}</span>}</Menu.Context>
        </Menu.Root>
        <Menu.Item value="romantic">Romantic</Menu.Item>
      </Menu.Content>
    </Menu.Positioner>
  )
  return (
    <div>
      <button type="button">Outside</button>
      <Menu.Root
        id="root"
        loopFocus={loopFocus}
        onSelect={(details) => log("root onSelect", details)}
        onOpenChange={(details) => log("root onOpenChange", details)}
        onHighlightChange={(details) => log("root onHighlightChange", details)}
      >
        <Menu.Trigger>Paintings</Menu.Trigger>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item value="bosch">Bosch</Menu.Item>
            <Menu.Root
              id="school"
              loopFocus={loopFocus}
              onSelect={(details) => log("school onSelect", details)}
              onOpenChange={(details) => log("school onOpenChange", details)}
              onHighlightChange={(details) => log("school onHighlightChange", details)}
            >
              <Menu.TriggerItem>Schools</Menu.TriggerItem>
              {portalled ? <Portal>{schools}</Portal> : schools}
              <Menu.Context>{(api) => <span data-testid="school-open">{String(api.open)}</span>}</Menu.Context>
            </Menu.Root>
            <Menu.Item value="vermeer">Vermeer</Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
        <Menu.Context>{(api) => <span data-testid="root-open">{String(api.open)}</span>}</Menu.Context>
      </Menu.Root>
    </div>
  )
}
