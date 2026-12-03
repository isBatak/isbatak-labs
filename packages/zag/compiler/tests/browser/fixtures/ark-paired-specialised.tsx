import { Popover } from "@ark-ui/react/popover"
import { Switch } from "@ark-ui/react/switch"
import { Tabs } from "@ark-ui/react/tabs"
import { ToggleGroup } from "@ark-ui/react/toggle-group"
import { useState } from "react"

import type { FixtureProps, Log } from "../harness.tsx"

function TabsSection({ log, renders }: { log: Log; renders: number }) {
  return (
    <Tabs.Root
      id="tabs"
      defaultValue="a"
      orientation="vertical"
      activationMode="manual"
      loopFocus={false}
      data-renders={renders}
      onValueChange={(details) => log("onValueChange", details)}
      onFocusChange={(details) => log("onFocusChange", details)}
    >
      <Tabs.List aria-label="Sections">
        <Tabs.Trigger value="a">A</Tabs.Trigger>
        <Tabs.Trigger value="b">B</Tabs.Trigger>
        <Tabs.Trigger value="c">C</Tabs.Trigger>
      </Tabs.List>
    </Tabs.Root>
  )
}

function ToggleGroupSection({ log }: { log: Log }) {
  return (
    <ToggleGroup.Root
      id="toggle"
      multiple
      orientation="vertical"
      loopFocus={false}
      onValueChange={(details) => log("onToggleChange", details)}
    >
      <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
      <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
    </ToggleGroup.Root>
  )
}

function SwitchSection({ log }: { log: Log }) {
  return (
    <Switch.Root id="switch" readOnly onCheckedChange={(details) => log("onSwitchChange", details)}>
      <Switch.Control>
        <Switch.Thumb />
      </Switch.Control>
      <Switch.Label>Locked</Switch.Label>
      <Switch.HiddenInput />
    </Switch.Root>
  )
}

function PopoverSection({ log }: { log: Log }) {
  return (
    <Popover.Root
      id="popover"
      modal
      closeOnInteractOutside={false}
      onOpenChange={(details) => log("onOpenChange", details)}
    >
      <Popover.Trigger>
        Toggle
        <Popover.Indicator>▾</Popover.Indicator>
      </Popover.Trigger>
    </Popover.Root>
  )
}

export default function ArkPairedSpecialisedFixture({ log }: FixtureProps) {
  const [renders, setRenders] = useState(0)
  return (
    <div>
      <button type="button" onClick={() => setRenders((value) => value + 1)}>
        Rerender
      </button>
      <TabsSection log={log} renders={renders} />
      <ToggleGroupSection log={log} />
      <SwitchSection log={log} />
      <PopoverSection log={log} />
    </div>
  )
}
