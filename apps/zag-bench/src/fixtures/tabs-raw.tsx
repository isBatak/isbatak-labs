import { normalizeProps, useMachine } from "@zag-js/react"
import * as tabs from "@zag-js/tabs"
import { useId } from "react"

import type { FixtureProps } from "./types.ts"

function TabsInstance({ onEvent }: Pick<FixtureProps, "onEvent">) {
  const service = useMachine(tabs.machine, {
    id: useId(),
    defaultValue: "overview",
    onValueChange: () => onEvent("tabs.onValueChange"),
    onFocusChange: () => onEvent("tabs.onFocusChange"),
  })
  const api = tabs.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <div {...api.getListProps()}>
        <button {...api.getTriggerProps({ value: "overview" })}>Overview</button>
        <button {...api.getTriggerProps({ value: "activity" })}>Activity</button>
        <button {...api.getTriggerProps({ value: "settings" })}>Settings</button>
        <button {...api.getTriggerProps({ value: "archive", disabled: true })}>Archive</button>
        <div {...api.getIndicatorProps()} />
      </div>
      <div {...api.getContentProps({ value: "overview" })}>Overview panel</div>
      <div {...api.getContentProps({ value: "activity" })}>Activity panel</div>
      <div {...api.getContentProps({ value: "settings" })}>Settings panel</div>
      <div {...api.getContentProps({ value: "archive" })}>Archive panel</div>
    </div>
  )
}

export default function TabsRawFixture({ count, onEvent }: FixtureProps) {
  return (
    <div data-fixture="tabs-raw">
      {Array.from({ length: count }, (_, index) => (
        <TabsInstance key={index} onEvent={onEvent} />
      ))}
    </div>
  )
}
