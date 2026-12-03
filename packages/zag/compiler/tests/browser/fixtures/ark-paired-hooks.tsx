import { Checkbox, type CheckboxCheckedState } from "@ark-ui/react/checkbox"
import { Popover } from "@ark-ui/react/popover"
import { Switch } from "@ark-ui/react/switch"
import { Tabs } from "@ark-ui/react/tabs"
import { ToggleGroup } from "@ark-ui/react/toggle-group"
import { useRef, useState, type Ref } from "react"

import type { FixtureProps, Log } from "../harness.tsx"

export interface ArkPairedHooksFixtureProps extends FixtureProps {
  orientation?: "horizontal" | "vertical"
}

interface TabsSectionProps {
  log: Log
  tab: string
  onTab: (tab: string) => void
  renders: number
  orientation: "horizontal" | "vertical" | undefined
  tabsRef: Ref<HTMLDivElement>
}

function TabsSection({ log, tab, onTab, renders, orientation, tabsRef }: TabsSectionProps) {
  return (
    <Tabs.Root
      ref={tabsRef}
      id="tabs"
      value={tab}
      orientation={orientation}
      className="tabs"
      data-renders={renders}
      onValueChange={(details) => {
        log("onValueChange", details)
        onTab(details.value)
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
  )
}

function CheckboxSection({ log }: { log: Log }) {
  const [checked, setChecked] = useState<CheckboxCheckedState>(false)
  return (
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
  )
}

function SwitchSection({ log, renders }: { log: Log; renders: number }) {
  return (
    <Switch.Root id="switch" onCheckedChange={(details) => log("onSwitchChange", details)}>
      <Switch.Control>
        <Switch.Thumb />
      </Switch.Control>
      <Switch.Label>Notify {renders > 0 ? "again" : "once"}</Switch.Label>
      <Switch.HiddenInput />
    </Switch.Root>
  )
}

function ToggleGroupSection({ log }: { log: Log }) {
  return (
    <ToggleGroup.Root id="toggle" multiple onValueChange={(details) => log("onToggleChange", details)}>
      <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
      <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
    </ToggleGroup.Root>
  )
}

function PopoverSection({ log }: { log: Log }) {
  return (
    <Popover.Root id="popover" onOpenChange={(details) => log("onOpenChange", details)}>
      <Popover.Trigger>
        Toggle
        <Popover.Indicator>▾</Popover.Indicator>
      </Popover.Trigger>
    </Popover.Root>
  )
}

export default function ArkPairedHooksFixture({ log, orientation }: ArkPairedHooksFixtureProps) {
  const [tab, setTab] = useState("a")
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
      <TabsSection log={log} tab={tab} onTab={setTab} renders={renders} orientation={orientation} tabsRef={tabsRef} />
      <CheckboxSection log={log} />
      <SwitchSection log={log} renders={renders} />
      <ToggleGroupSection log={log} />
      <PopoverSection log={log} />
    </div>
  )
}
