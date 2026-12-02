import { Tabs } from "@ark-ui/react/tabs"

import type { FixtureProps } from "./types.ts"

function TabsInstance({ onEvent }: Pick<FixtureProps, "onEvent">) {
  return (
    <Tabs.Root
      defaultValue="overview"
      onValueChange={() => onEvent("tabs.onValueChange")}
      onFocusChange={() => onEvent("tabs.onFocusChange")}
    >
      <Tabs.List>
        <Tabs.Trigger value="overview">Overview</Tabs.Trigger>
        <Tabs.Trigger value="activity">Activity</Tabs.Trigger>
        <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
        <Tabs.Trigger value="archive" disabled>
          Archive
        </Tabs.Trigger>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Content value="overview">Overview panel</Tabs.Content>
      <Tabs.Content value="activity">Activity panel</Tabs.Content>
      <Tabs.Content value="settings">Settings panel</Tabs.Content>
      <Tabs.Content value="archive">Archive panel</Tabs.Content>
    </Tabs.Root>
  )
}

export default function TabsArkFixture({ count, onEvent }: FixtureProps) {
  return (
    <div data-fixture="tabs-ark">
      {Array.from({ length: count }, (_, index) => (
        <TabsInstance key={index} onEvent={onEvent} />
      ))}
    </div>
  )
}
