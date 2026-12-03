import { Switch } from "@ark-ui/react/switch"
import { Tabs } from "@ark-ui/react/tabs"
import { memo, useState } from "react"

import type { FixtureProps } from "../harness.tsx"

const ArrowTabs = ({ log, value, onPick }: FixtureProps & { value: string; onPick: (value: string) => void }) => (
  <Tabs.Root
    id="tabs"
    value={value}
    onValueChange={(details) => {
      log("onValueChange", details)
      onPick(details.value)
    }}
    onFocusChange={(details) => log("onFocusChange", details)}
  >
    <Tabs.List aria-label="Sections">
      <Tabs.Trigger value="a">A</Tabs.Trigger>
      <Tabs.Trigger value="b">B</Tabs.Trigger>
      <Tabs.Trigger value="c">C</Tabs.Trigger>
    </Tabs.List>
  </Tabs.Root>
)

const BareSwitch = memo(({ log }: FixtureProps) => (
  <Switch.Root id="switch" onCheckedChange={(details) => log("onSwitchChange", details)}>
    <Switch.Control>
      <Switch.Thumb />
    </Switch.Control>
    <Switch.Label>Notify</Switch.Label>
    <Switch.HiddenInput />
  </Switch.Root>
))

export default function ArkArrowHooksFixture({ log }: FixtureProps) {
  const [tab, setTab] = useState("a")
  return (
    <div>
      <button type="button" onClick={() => setTab("c")}>
        Pick C
      </button>
      <ArrowTabs log={log} value={tab} onPick={setTab} />
      <BareSwitch log={log} />
    </div>
  )
}
