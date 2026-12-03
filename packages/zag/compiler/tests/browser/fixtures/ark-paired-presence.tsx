import { Checkbox, type CheckboxCheckedState } from "@ark-ui/react/checkbox"
import { Popover } from "@ark-ui/react/popover"
import { useState } from "react"

import type { FixtureProps, Log } from "../harness.tsx"

export interface ArkPairedPresenceFixtureProps extends FixtureProps {
  lazyMount?: boolean
  unmountOnExit?: boolean
  second?: string
}

interface CheckboxSectionProps {
  log: Log
  checked: CheckboxCheckedState
  mixed: boolean
  onChecked: (checked: CheckboxCheckedState) => void
}

function CheckboxSection({ log, checked, mixed, onChecked }: CheckboxSectionProps) {
  return (
    <Checkbox.Root
      id="checkbox"
      checked={checked}
      onCheckedChange={(details) => {
        log("onCheckedChange", details)
        onChecked(details.checked)
      }}
    >
      <Checkbox.Control>
        <Checkbox.Indicator>✓</Checkbox.Indicator>
        <Checkbox.Indicator indeterminate>–</Checkbox.Indicator>
        <Checkbox.Indicator indeterminate={mixed} data-mixed={String(mixed)}>
          ?
        </Checkbox.Indicator>
      </Checkbox.Control>
      <Checkbox.Label>Accept</Checkbox.Label>
      <Checkbox.HiddenInput />
    </Checkbox.Root>
  )
}

interface PopoverSectionProps {
  log: Log
  lazyMount: boolean | undefined
  unmountOnExit: boolean | undefined
  second: string
}

function PopoverSection({ log, lazyMount, unmountOnExit, second }: PopoverSectionProps) {
  return (
    <Popover.Root
      id="popover"
      lazyMount={lazyMount}
      unmountOnExit={unmountOnExit}
      onOpenChange={(details) => log("onOpenChange", details)}
    >
      <Popover.Trigger className="trigger">Open</Popover.Trigger>
      <Popover.Trigger value={second}>Second</Popover.Trigger>
      <Popover.Positioner>
        <Popover.Content>
          <Popover.Title>Title</Popover.Title>
          <input aria-label="Name" />
          <Popover.CloseTrigger>Close</Popover.CloseTrigger>
        </Popover.Content>
      </Popover.Positioner>
    </Popover.Root>
  )
}

export default function ArkPairedPresenceFixture({
  log,
  lazyMount,
  unmountOnExit,
  second = "other",
}: ArkPairedPresenceFixtureProps) {
  const [checked, setChecked] = useState<CheckboxCheckedState>(false)
  const [mixed, setMixed] = useState(false)
  return (
    <div style={{ padding: "240px" }}>
      <button type="button">Outside</button>
      <button type="button" onClick={() => setChecked("indeterminate")}>
        Indeterminate
      </button>
      <button type="button" onClick={() => setMixed((value) => !value)}>
        Mixed
      </button>
      <CheckboxSection log={log} checked={checked} mixed={mixed} onChecked={setChecked} />
      <PopoverSection log={log} lazyMount={lazyMount} unmountOnExit={unmountOnExit} second={second} />
    </div>
  )
}
