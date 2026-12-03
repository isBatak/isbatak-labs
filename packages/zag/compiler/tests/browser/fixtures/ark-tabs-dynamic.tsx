import { Tabs } from "@ark-ui/react/tabs"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export interface ArkDynamicTabsFixtureProps extends FixtureProps {
  second?: string
}

export default function ArkDynamicTabsFixture({ log, second = "b" }: ArkDynamicTabsFixtureProps) {
  const [locked, setLocked] = useState<boolean | undefined>(undefined)
  return (
    <>
      <button type="button" onClick={() => setLocked((value) => (value === undefined ? true : !value))}>
        Lock
      </button>
      <Tabs.Root
        id="tabs"
        defaultValue="a"
        onValueChange={(details) => log("onValueChange", details)}
        onFocusChange={(details) => log("onFocusChange", details)}
      >
        <Tabs.List>
          <Tabs.Trigger value="a">A</Tabs.Trigger>
          <Tabs.Trigger className="second" value={second} disabled={locked} data-locked={String(locked)}>
            B
          </Tabs.Trigger>
          <Tabs.Trigger value={`${second}-next`} disabled={locked === true ? false : undefined}>
            C
          </Tabs.Trigger>
          <Tabs.Indicator />
        </Tabs.List>
        <Tabs.Content value="a">Panel A</Tabs.Content>
        <Tabs.Content value={second}>Panel B</Tabs.Content>
        <Tabs.Content value={`${second}-next`}>Panel C</Tabs.Content>
      </Tabs.Root>
    </>
  )
}
