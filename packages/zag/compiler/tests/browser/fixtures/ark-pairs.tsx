import { Checkbox } from "@ark-ui/react/checkbox"
import { Dialog } from "@ark-ui/react/dialog"
import { Popover } from "@ark-ui/react/popover"
import { Switch } from "@ark-ui/react/switch"
import { Tabs } from "@ark-ui/react/tabs"
import { ToggleGroup } from "@ark-ui/react/toggle-group"
import { Tooltip } from "@ark-ui/react/tooltip"
import { Caliper } from "@isbatak/ark-caliper/react"
import { useState } from "react"

import type { FixtureProps, Log } from "../harness.tsx"

export type Pair = "tabs" | "checkbox" | "switch" | "toggle-group" | "popover" | "dialog" | "tooltip" | "caliper"

export interface ArkPairsFixtureProps extends FixtureProps {
  pair: Pair
}

function SplitTabsTrigger() {
  return <Tabs.Trigger value="split-c">Split C</Tabs.Trigger>
}

function HookedTabs({ log }: { log: Log }) {
  return (
    <Tabs.Root
      id="hooked-tabs"
      defaultValue="hooked-a"
      onValueChange={(details) => log("hooked onValueChange", details)}
    >
      <Tabs.List aria-label="Hooked">
        <Tabs.Trigger value="hooked-a">Hooked A</Tabs.Trigger>
        <Tabs.Trigger value="hooked-b">Hooked B</Tabs.Trigger>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Content value="hooked-a">Hooked A panel</Tabs.Content>
      <Tabs.Content value="hooked-b">Hooked B panel</Tabs.Content>
    </Tabs.Root>
  )
}

function TabsPairs({ log }: { log: Log }) {
  const [value, setValue] = useState("paired-a")
  return (
    <div>
      <HookedTabs log={log} />
      <Tabs.Root
        id="paired-tabs"
        value={value}
        onValueChange={(details) => {
          log("paired onValueChange", details)
          setValue(details.value)
        }}
      >
        <Tabs.List aria-label="Paired">
          <Tabs.Trigger value="paired-a">Paired A</Tabs.Trigger>
          <Tabs.Trigger value="paired-b">Paired B</Tabs.Trigger>
          <Tabs.Indicator />
        </Tabs.List>
      </Tabs.Root>
      <Tabs.Root
        id="split-tabs"
        defaultValue="split-a"
        onValueChange={(details) => log("split onValueChange", details)}
      >
        <Tabs.List aria-label="Split">
          <Tabs.Trigger value="split-a">Split A</Tabs.Trigger>
          <Tabs.Trigger value="split-b">Split B</Tabs.Trigger>
          <SplitTabsTrigger />
        </Tabs.List>
        <Tabs.Content value="split-a">Split A panel</Tabs.Content>
        <Tabs.Content value="split-c">Split C panel</Tabs.Content>
      </Tabs.Root>
      <Tabs.Root
        id="escaped-tabs"
        defaultValue="escaped-a"
        onValueChange={(details) => log("escaped onValueChange", details)}
      >
        <Tabs.List aria-label="Escaped">
          <Tabs.Trigger value="escaped-a">Escaped A</Tabs.Trigger>
          <Tabs.Trigger value="escaped-b">Escaped B</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Context>{(api) => <span data-testid="escaped-tabs">{api.value}</span>}</Tabs.Context>
      </Tabs.Root>
    </div>
  )
}

function SplitCheckboxLabel() {
  return <Checkbox.Label>Split check</Checkbox.Label>
}

function HookedCheckbox({ log }: { log: Log }) {
  return (
    <Checkbox.Root id="hooked-checkbox" onCheckedChange={(details) => log("hooked onCheckedChange", details)}>
      <Checkbox.Control>
        <Checkbox.Indicator>✓</Checkbox.Indicator>
      </Checkbox.Control>
      <Checkbox.Label>Hooked check</Checkbox.Label>
      <Checkbox.HiddenInput />
    </Checkbox.Root>
  )
}

function CheckboxPairs({ log }: { log: Log }) {
  return (
    <div>
      <HookedCheckbox log={log} />
      <Checkbox.Root id="paired-checkbox" onCheckedChange={(details) => log("paired onCheckedChange", details)}>
        <Checkbox.Control>
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Control>
        <Checkbox.Label>Paired check</Checkbox.Label>
        <Checkbox.HiddenInput />
      </Checkbox.Root>
      <Checkbox.Root id="split-checkbox" onCheckedChange={(details) => log("split onCheckedChange", details)}>
        <Checkbox.Control>
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Control>
        <SplitCheckboxLabel />
        <Checkbox.HiddenInput />
      </Checkbox.Root>
      <Checkbox.Root id="escaped-checkbox" onCheckedChange={(details) => log("escaped onCheckedChange", details)}>
        <Checkbox.Control>
          <Checkbox.Indicator>✓</Checkbox.Indicator>
        </Checkbox.Control>
        <Checkbox.Label>Escaped check</Checkbox.Label>
        <Checkbox.Context>
          {(api) => <span data-testid="escaped-checkbox">{String(api.checked)}</span>}
        </Checkbox.Context>
        <Checkbox.HiddenInput />
      </Checkbox.Root>
    </div>
  )
}

function SplitSwitchThumb() {
  return (
    <Switch.Control>
      <Switch.Thumb />
    </Switch.Control>
  )
}

function HookedSwitch({ log }: { log: Log }) {
  return (
    <Switch.Root id="hooked-switch" onCheckedChange={(details) => log("hooked onCheckedChange", details)}>
      <Switch.Control>
        <Switch.Thumb />
      </Switch.Control>
      <Switch.Label>Hooked switch</Switch.Label>
      <Switch.HiddenInput />
    </Switch.Root>
  )
}

function SwitchPairs({ log }: { log: Log }) {
  return (
    <div>
      <HookedSwitch log={log} />
      <Switch.Root id="paired-switch" onCheckedChange={(details) => log("paired onCheckedChange", details)}>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Switch.Label>Paired switch</Switch.Label>
        <Switch.HiddenInput />
      </Switch.Root>
      <Switch.Root id="split-switch" onCheckedChange={(details) => log("split onCheckedChange", details)}>
        <SplitSwitchThumb />
        <Switch.Label>Split switch</Switch.Label>
        <Switch.HiddenInput />
      </Switch.Root>
      <Switch.Root id="escaped-switch" onCheckedChange={(details) => log("escaped onCheckedChange", details)}>
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
        <Switch.Label>Escaped switch</Switch.Label>
        <Switch.Context>{(api) => <span data-testid="escaped-switch">{String(api.checked)}</span>}</Switch.Context>
        <Switch.HiddenInput />
      </Switch.Root>
    </div>
  )
}

function SplitToggleItem() {
  return <ToggleGroup.Item value="split-italic">Split italic</ToggleGroup.Item>
}

function HookedToggleGroup({ log }: { log: Log }) {
  return (
    <ToggleGroup.Root id="hooked-toggle" onValueChange={(details) => log("hooked onValueChange", details)}>
      <ToggleGroup.Item value="hooked-bold">Hooked bold</ToggleGroup.Item>
      <ToggleGroup.Item value="hooked-italic">Hooked italic</ToggleGroup.Item>
    </ToggleGroup.Root>
  )
}

function ToggleGroupPairs({ log }: { log: Log }) {
  return (
    <div>
      <HookedToggleGroup log={log} />
      <ToggleGroup.Root id="paired-toggle" onValueChange={(details) => log("paired onValueChange", details)}>
        <ToggleGroup.Item value="paired-bold">Paired bold</ToggleGroup.Item>
        <ToggleGroup.Item value="paired-italic">Paired italic</ToggleGroup.Item>
      </ToggleGroup.Root>
      <ToggleGroup.Root id="split-toggle" multiple onValueChange={(details) => log("split onValueChange", details)}>
        <ToggleGroup.Item value="split-bold">Split bold</ToggleGroup.Item>
        <SplitToggleItem />
      </ToggleGroup.Root>
      <ToggleGroup.Root id="escaped-toggle" onValueChange={(details) => log("escaped onValueChange", details)}>
        <ToggleGroup.Item value="escaped-bold">Escaped bold</ToggleGroup.Item>
        <ToggleGroup.Item value="escaped-italic">Escaped italic</ToggleGroup.Item>
        <ToggleGroup.Context>
          {(api) => <span data-testid="escaped-toggle">{api.value.join(",")}</span>}
        </ToggleGroup.Context>
      </ToggleGroup.Root>
    </div>
  )
}

function SplitPopoverLayer({ name }: { name: string }) {
  return (
    <Popover.Positioner>
      <Popover.Content>
        <Popover.Title>{name} title</Popover.Title>
        <Popover.CloseTrigger aria-label={`close ${name}`}>Close</Popover.CloseTrigger>
      </Popover.Content>
    </Popover.Positioner>
  )
}

function HookedPopover({ log }: { log: Log }) {
  return (
    <Popover.Root id="hooked-popover" onOpenChange={(details) => log("hooked onOpenChange", details)}>
      <Popover.Trigger>Hooked popover</Popover.Trigger>
      <Popover.Positioner>
        <Popover.Content>
          <Popover.Title>Hooked title</Popover.Title>
          <Popover.Description>Hooked description</Popover.Description>
          <Popover.CloseTrigger aria-label="close hooked">Close</Popover.CloseTrigger>
        </Popover.Content>
      </Popover.Positioner>
    </Popover.Root>
  )
}

function PopoverPairs({ log }: { log: Log }) {
  return (
    <div>
      <HookedPopover log={log} />
      <button type="button">Outside</button>
      <Popover.Root id="paired-popover" onOpenChange={(details) => log("paired onOpenChange", details)}>
        <Popover.Trigger>
          Paired popover
          <Popover.Indicator>▾</Popover.Indicator>
        </Popover.Trigger>
        <Popover.Positioner>
          <Popover.Content>
            <Popover.Title>Paired title</Popover.Title>
            <Popover.CloseTrigger aria-label="close paired">Close</Popover.CloseTrigger>
          </Popover.Content>
        </Popover.Positioner>
      </Popover.Root>
      <Popover.Root id="split-popover" onOpenChange={(details) => log("split onOpenChange", details)}>
        <Popover.Trigger>Split popover</Popover.Trigger>
        <SplitPopoverLayer name="split" />
      </Popover.Root>
      <Popover.Root id="escaped-popover" onOpenChange={(details) => log("escaped onOpenChange", details)}>
        <Popover.Trigger>Escaped popover</Popover.Trigger>
        <Popover.Context>{(api) => <span data-testid="escaped-popover">{String(api.open)}</span>}</Popover.Context>
        <SplitPopoverLayer name="escaped" />
      </Popover.Root>
    </div>
  )
}

function SplitDialogLayer({ name }: { name: string }) {
  return (
    <>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.Title>{name} title</Dialog.Title>
          <Dialog.Description>{name} description</Dialog.Description>
          <Dialog.CloseTrigger aria-label={`close ${name}`}>Close</Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Positioner>
    </>
  )
}

function HookedDialog({ log }: { log: Log }) {
  return (
    <Dialog.Root id="hooked-dialog" onOpenChange={(details) => log("hooked onOpenChange", details)}>
      <Dialog.Trigger>Hooked dialog</Dialog.Trigger>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content>
          <Dialog.Title>Hooked title</Dialog.Title>
          <Dialog.CloseTrigger aria-label="close hooked">Close</Dialog.CloseTrigger>
        </Dialog.Content>
      </Dialog.Positioner>
    </Dialog.Root>
  )
}

function DialogPairs({ log }: { log: Log }) {
  return (
    <div>
      <HookedDialog log={log} />
      <Dialog.Root id="paired-dialog" onOpenChange={(details) => log("paired onOpenChange", details)}>
        <Dialog.Trigger>Paired dialog</Dialog.Trigger>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Title>Paired title</Dialog.Title>
            <Dialog.Description>Paired description</Dialog.Description>
            <Dialog.CloseTrigger aria-label="close paired">Close</Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
      <Dialog.Root id="split-dialog" onOpenChange={(details) => log("split onOpenChange", details)}>
        <Dialog.Trigger>Split dialog</Dialog.Trigger>
        <SplitDialogLayer name="split" />
      </Dialog.Root>
      <Dialog.Root id="escaped-dialog" onOpenChange={(details) => log("escaped onOpenChange", details)}>
        <Dialog.Trigger>Escaped dialog</Dialog.Trigger>
        <Dialog.Context>{(api) => <span data-testid="escaped-dialog">{String(api.open)}</span>}</Dialog.Context>
        <SplitDialogLayer name="escaped" />
      </Dialog.Root>
    </div>
  )
}

function SplitTooltipLayer({ name }: { name: string }) {
  return (
    <Tooltip.Positioner>
      <Tooltip.Content>{name} tip</Tooltip.Content>
    </Tooltip.Positioner>
  )
}

function HookedTooltip({ log }: { log: Log }) {
  return (
    <Tooltip.Root id="hooked-tooltip" onOpenChange={(details) => log("hooked onOpenChange", details)}>
      <Tooltip.Trigger>Hooked</Tooltip.Trigger>
      <Tooltip.Positioner>
        <Tooltip.Content>Hooked tip</Tooltip.Content>
      </Tooltip.Positioner>
    </Tooltip.Root>
  )
}

function TooltipPairs({ log }: { log: Log }) {
  return (
    <div style={{ display: "flex", gap: "60px", padding: "40px" }}>
      <HookedTooltip log={log} />
      <button type="button">Outside</button>
      <Tooltip.Root id="paired-tooltip" onOpenChange={(details) => log("paired onOpenChange", details)}>
        <Tooltip.Trigger>Paired</Tooltip.Trigger>
        <Tooltip.Positioner>
          <Tooltip.Arrow>
            <Tooltip.ArrowTip />
          </Tooltip.Arrow>
          <Tooltip.Content>Paired tip</Tooltip.Content>
        </Tooltip.Positioner>
      </Tooltip.Root>
      <Tooltip.Root id="split-tooltip" onOpenChange={(details) => log("split onOpenChange", details)}>
        <Tooltip.Trigger>Split</Tooltip.Trigger>
        <SplitTooltipLayer name="Split" />
      </Tooltip.Root>
      <Tooltip.Root id="escaped-tooltip" onOpenChange={(details) => log("escaped onOpenChange", details)}>
        <Tooltip.Trigger>Escaped</Tooltip.Trigger>
        <Tooltip.Context>{(api) => <span data-testid="escaped-tooltip">{String(api.open)}</span>}</Tooltip.Context>
        <SplitTooltipLayer name="Escaped" />
      </Tooltip.Root>
    </div>
  )
}

function SplitCaliperTrigger() {
  return <Caliper.OverlayTrigger aria-label="Split measurements" />
}

function CaliperPairs({ log }: { log: Log }) {
  return (
    <div>
      <Caliper.Root id="paired-caliper" onOverlayChange={(details) => log("paired onOverlayChange", details)}>
        <Caliper.OverlayTrigger aria-label="Paired measurements" />
        <Caliper.Canvas>
          <Caliper.Frame magnify={2}>
            <Caliper.Subject>Paired subject</Caliper.Subject>
            <Caliper.Hatch spanX={{ start: 0, size: 4 }} />
          </Caliper.Frame>
        </Caliper.Canvas>
        <Caliper.Caption>Paired caption</Caliper.Caption>
      </Caliper.Root>
      <Caliper.Root id="split-caliper" onOverlayChange={(details) => log("split onOverlayChange", details)}>
        <SplitCaliperTrigger />
        <Caliper.Canvas>
          <Caliper.Frame magnify={2}>
            <Caliper.Subject>Split subject</Caliper.Subject>
            <Caliper.Hatch spanX={{ start: 0, size: 4 }} />
          </Caliper.Frame>
        </Caliper.Canvas>
        <Caliper.Caption>Split caption</Caliper.Caption>
      </Caliper.Root>
    </div>
  )
}

export default function ArkPairsFixture({ log, pair }: ArkPairsFixtureProps) {
  return (
    <div>
      {pair === "tabs" && <TabsPairs log={log} />}
      {pair === "checkbox" && <CheckboxPairs log={log} />}
      {pair === "switch" && <SwitchPairs log={log} />}
      {pair === "toggle-group" && <ToggleGroupPairs log={log} />}
      {pair === "popover" && <PopoverPairs log={log} />}
      {pair === "dialog" && <DialogPairs log={log} />}
      {pair === "tooltip" && <TooltipPairs log={log} />}
      {pair === "caliper" && <CaliperPairs log={log} />}
    </div>
  )
}
