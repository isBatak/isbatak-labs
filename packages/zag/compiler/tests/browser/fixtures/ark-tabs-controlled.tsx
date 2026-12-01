import { Tabs } from "@ark-ui/react/tabs"
import { useState } from "react"

import type { FixtureProps } from "../harness.tsx"

export type ArkControlledTabsFixtureProps = FixtureProps & {
  initialValue: string | null
  follow: boolean
}

export default function ArkControlledTabsFixture({ log, initialValue, follow }: ArkControlledTabsFixtureProps) {
  const [value, setValue] = useState(initialValue)
  return (
    <div>
      <button type="button" onClick={() => setValue("c")}>
        Set C
      </button>
      <button type="button" onClick={() => setValue(null)}>
        Clear
      </button>
      <span data-testid="parent-value">{String(value)}</span>
      <Tabs.Root
        id="tabs"
        value={value}
        onValueChange={(details) => {
          log("onValueChange", details)
          if (follow) setValue(details.value)
        }}
        onFocusChange={(details) => log("onFocusChange", details)}
      >
        <Tabs.Context>{(api) => <span data-testid="api-value">{String(api.value)}</span>}</Tabs.Context>
        <Tabs.List>
          <Tabs.Trigger value="a">A</Tabs.Trigger>
          <Tabs.Trigger value="b">B</Tabs.Trigger>
          <Tabs.Trigger value="c">C</Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="a">Panel A</Tabs.Content>
        <Tabs.Content value="b">Panel B</Tabs.Content>
        <Tabs.Content value="c">Panel C</Tabs.Content>
      </Tabs.Root>
    </div>
  )
}
