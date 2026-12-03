import { Checkbox, useCheckboxContext } from "@ark-ui/react/checkbox"
import { Dialog, useDialogContext } from "@ark-ui/react/dialog"
import { Popover, usePopoverContext } from "@ark-ui/react/popover"
import { Switch, useSwitchContext } from "@ark-ui/react/switch"
import { Tabs, useTabsContext } from "@ark-ui/react/tabs"
import { ToggleGroup, useToggleGroupContext } from "@ark-ui/react/toggle-group"
import { Tooltip, useTooltipContext } from "@ark-ui/react/tooltip"

import type { FixtureProps, Log } from "../harness.tsx"
import type { Pair } from "./ark-pairs.tsx"

export interface ArkPairsEscapedFixtureProps extends FixtureProps {
  pair: Exclude<Pair, "caliper">
}

function TabsValue() {
  const tabs = useTabsContext()
  return (
    <button type="button" onClick={() => tabs.setValue("escaped-b")}>
      Escaped tabs {tabs.value}
    </button>
  )
}

function TabsEscaped({ log }: { log: Log }) {
  return (
    <div>
      <Tabs.Root id="escaped-tabs" defaultValue="escaped-a" onValueChange={(details) => log("onValueChange", details)}>
        <Tabs.List aria-label="Escaped">
          <Tabs.Trigger value="escaped-a">Escaped A</Tabs.Trigger>
          <Tabs.Trigger value="escaped-b">Escaped B</Tabs.Trigger>
          <Tabs.Indicator />
        </Tabs.List>
        <TabsValue />
      </Tabs.Root>
      <Tabs.Root id="sibling-tabs" defaultValue="sibling-a" onValueChange={(details) => log("sibling", details)}>
        <Tabs.List aria-label="Sibling">
          <Tabs.Trigger value="sibling-a">Sibling A</Tabs.Trigger>
          <Tabs.Trigger value="sibling-b">Sibling B</Tabs.Trigger>
        </Tabs.List>
      </Tabs.Root>
    </div>
  )
}

function CheckboxValue() {
  const checkbox = useCheckboxContext()
  return (
    <button type="button" onClick={() => checkbox.toggleChecked()}>
      Escaped checkbox {String(checkbox.checked)}
    </button>
  )
}

function CheckboxEscaped({ log }: { log: Log }) {
  return (
    <Checkbox.Root id="escaped-checkbox" onCheckedChange={(details) => log("onCheckedChange", details)}>
      <Checkbox.Control>
        <Checkbox.Indicator>✓</Checkbox.Indicator>
      </Checkbox.Control>
      <Checkbox.Label>Escaped check</Checkbox.Label>
      <Checkbox.HiddenInput />
      <CheckboxValue />
    </Checkbox.Root>
  )
}

function SwitchValue() {
  const api = useSwitchContext()
  return (
    <button type="button" onClick={() => api.toggleChecked()}>
      Escaped switch {String(api.checked)}
    </button>
  )
}

function SwitchEscaped({ log }: { log: Log }) {
  return (
    <Switch.Root id="escaped-switch" onCheckedChange={(details) => log("onCheckedChange", details)}>
      <Switch.Control>
        <Switch.Thumb />
      </Switch.Control>
      <Switch.Label>Escaped label</Switch.Label>
      <Switch.HiddenInput />
      <SwitchValue />
    </Switch.Root>
  )
}

function ToggleGroupValue() {
  const api = useToggleGroupContext()
  return (
    <button type="button" onClick={() => api.setValue(["escaped-italic"])}>
      Escaped toggle {api.value.join(",")}
    </button>
  )
}

function ToggleGroupEscaped({ log }: { log: Log }) {
  return (
    <ToggleGroup.Root id="escaped-toggle" multiple onValueChange={(details) => log("onValueChange", details)}>
      <ToggleGroup.Item value="escaped-bold">Escaped bold</ToggleGroup.Item>
      <ToggleGroup.Item value="escaped-italic">Escaped italic</ToggleGroup.Item>
      <ToggleGroupValue />
    </ToggleGroup.Root>
  )
}

function PopoverValue() {
  const api = usePopoverContext()
  return (
    <button type="button" onClick={() => api.setOpen(!api.open)}>
      Escaped popover {String(api.open)}
    </button>
  )
}

function PopoverEscaped({ log }: { log: Log }) {
  return (
    <div>
      <button type="button">Outside</button>
      <Popover.Root id="escaped-popover" onOpenChange={(details) => log("onOpenChange", details)}>
        <Popover.Trigger>
          Escaped trigger
          <Popover.Indicator>▾</Popover.Indicator>
        </Popover.Trigger>
        <Popover.Positioner>
          <Popover.Content>
            <Popover.Title>Escaped title</Popover.Title>
            <Popover.CloseTrigger aria-label="close escaped">Close</Popover.CloseTrigger>
          </Popover.Content>
        </Popover.Positioner>
        <PopoverValue />
      </Popover.Root>
    </div>
  )
}

function DialogValue() {
  const api = useDialogContext()
  return (
    <button type="button" onClick={() => api.setOpen(true)}>
      Escaped dialog {String(api.open)}
    </button>
  )
}

function DialogEscaped({ log }: { log: Log }) {
  return (
    <Dialog.Root id="escaped-dialog" onOpenChange={(details) => log("onOpenChange", details)}>
      <Dialog.Trigger>Escaped trigger</Dialog.Trigger>
      <DialogValue />
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.Title>Escaped title</Dialog.Title>
          <Dialog.Description>Escaped description</Dialog.Description>
          <Dialog.CloseTrigger aria-label="close escaped">Close</Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  )
}

function TooltipValue() {
  const api = useTooltipContext()
  return <span data-testid="escaped-tooltip">{String(api.open)}</span>
}

function TooltipEscaped({ log }: { log: Log }) {
  return (
    <div style={{ display: "flex", gap: "60px", padding: "40px" }}>
      <button type="button">Outside</button>
      <Tooltip.Root id="escaped-tooltip" onOpenChange={(details) => log("onOpenChange", details)}>
        <Tooltip.Trigger>Escaped</Tooltip.Trigger>
        <Tooltip.Positioner>
          <Tooltip.Arrow>
            <Tooltip.ArrowTip />
          </Tooltip.Arrow>
          <Tooltip.Content>Escaped tip</Tooltip.Content>
        </Tooltip.Positioner>
        <TooltipValue />
      </Tooltip.Root>
    </div>
  )
}

export default function ArkPairsEscapedFixture({ log, pair }: ArkPairsEscapedFixtureProps) {
  return (
    <div>
      {pair === "tabs" && <TabsEscaped log={log} />}
      {pair === "checkbox" && <CheckboxEscaped log={log} />}
      {pair === "switch" && <SwitchEscaped log={log} />}
      {pair === "toggle-group" && <ToggleGroupEscaped log={log} />}
      {pair === "popover" && <PopoverEscaped log={log} />}
      {pair === "dialog" && <DialogEscaped log={log} />}
      {pair === "tooltip" && <TooltipEscaped log={log} />}
    </div>
  )
}
