import { Checkbox, type CheckboxCheckedState } from "@ark-ui/react/checkbox"
import { Popover } from "@ark-ui/react/popover"
import { Switch } from "@ark-ui/react/switch"
import { Tabs } from "@ark-ui/react/tabs"
import { ToggleGroup } from "@ark-ui/react/toggle-group"
import { useRef, useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export interface ArkPairedHooksFixtureProps extends FixtureProps {
  orientation?: "horizontal" | "vertical"
}

export default function ArkPairedHooksFixture({ log, orientation }: ArkPairedHooksFixtureProps) {
  const [tab, setTab] = useState("a")
  const [checked, setChecked] = useState<CheckboxCheckedState>(false)
  const [renders, setRenders] = useState(0)
  const tabsRef = useRef<HTMLDivElement>(null)
  return (
    <div>
      <button type="button" onClick={() => setTab("c")}>
        Pick C
      </button>
      <button type="button" onClick={() => setRenders((value) => value + 1)}>
        Rerender
      </button>
      <button
        type="button"
        onClick={() => log("tabsRef", { orientation: tabsRef.current?.getAttribute("aria-orientation") ?? null })}
      >
        Read ref
      </button>
      <Tabs.Root
        ref={tabsRef}
        id="tabs"
        value={tab}
        orientation={orientation}
        className="tabs"
        data-renders={renders}
        onValueChange={(details) => {
          log("onValueChange", details)
          setTab(details.value)
        }}
        onFocusChange={(details) => log("onFocusChange", details)}
      >
        <Tabs.List aria-label="Sections">
          <Tabs.Trigger value="a">A</Tabs.Trigger>
          <Tabs.Trigger value="b">B</Tabs.Trigger>
          <Tabs.Trigger value="c">C</Tabs.Trigger>
          <Tabs.Indicator />
        </Tabs.List>
      </Tabs.Root>
      <Checkbox.Root
        id="checkbox"
        checked={checked}
        onCheckedChange={(details) => {
          log("onCheckedChange", details)
          setChecked(details.checked)
        }}
      >
        <Checkbox.Control>
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Control>
        <Checkbox.Label>Accept</Checkbox.Label>
        <Checkbox.HiddenInput />
      </Checkbox.Root>
      <Switch.Root id="switch" onCheckedChange={(details) => log("onSwitchChange", details)}>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Switch.Label>Notify {renders > 0 ? "again" : "once"}</Switch.Label>
        <Switch.HiddenInput />
      </Switch.Root>
      <ToggleGroup.Root id="toggle" multiple onValueChange={(details) => log("onToggleChange", details)}>
        <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
        <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
      </ToggleGroup.Root>
      <Popover.Root id="popover" onOpenChange={(details) => log("onOpenChange", details)}>
        <Popover.Trigger>
          Toggle
          <Popover.Indicator>▾</Popover.Indicator>
        </Popover.Trigger>
      </Popover.Root>
    </div>
  )
}
