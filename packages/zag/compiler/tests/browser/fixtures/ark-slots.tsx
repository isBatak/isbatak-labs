import { Popover } from "@ark-ui/react/popover"
import { Tabs } from "@ark-ui/react/tabs"
import { useState } from "react"

import type { FixtureProps, Log } from "../harness.tsx"

function Row({ id, log }: { id: string; log: Log }) {
  log("render Row", id)
  return <p id={`row-${id}`}>Row {id}</p>
}

function Label({ text, log }: { text: string; log: Log }) {
  log("render Label", text)
  return <span>{text}</span>
}

export default function ArkSlotsFixture({ log }: FixtureProps) {
  const [rows, setRows] = useState(["one", "two"])
  const label = <Label text={`${rows.length} rows`} log={log} />
  return (
    <Tabs.Root id="slots-tabs" defaultValue="a" onValueChange={(details) => log("onValueChange", details)}>
      <Tabs.List aria-label="Slots">
        <Tabs.Trigger value="a">Rows</Tabs.Trigger>
        <Tabs.Trigger value="b">Settings</Tabs.Trigger>
        <Tabs.Indicator />
      </Tabs.List>
      {label}
      <Row id="header" log={log} />
      <Tabs.Content value="a">
        {rows.map((id) => (
          <Row key={id} id={id} log={log} />
        ))}
      </Tabs.Content>
      <Tabs.Content value="b">
        <Row id="settings" log={log} />
      </Tabs.Content>
      <div className="aside">
        <button type="button" onClick={() => setRows((current) => [...current, `row${current.length}`])}>
          Add row
        </button>
        <Popover.Root id="slots-popover" onOpenChange={(details) => log("onOpenChange", details)}>
          <Popover.Trigger>Open</Popover.Trigger>
          <Row id="beside-trigger" log={log} />
          <Popover.Positioner>
            <Popover.Content>
              <Row id="in-popover" log={log} />
            </Popover.Content>
          </Popover.Positioner>
        </Popover.Root>
      </div>
    </Tabs.Root>
  )
}
