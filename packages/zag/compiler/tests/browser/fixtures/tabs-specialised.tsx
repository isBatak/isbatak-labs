import { normalizeProps, useMachine } from "@zag-js/react"
import * as tabs from "@zag-js/tabs"

import type { FixtureProps, Log } from "../harness.tsx"

export type SpecialisedTabsFixtureProps = FixtureProps & {
  kind: "vertical-manual" | "deselectable-rtl" | "fixed-value"
}

function VerticalManualTabs({ log }: { log: Log }) {
  const service = useMachine(tabs.machine, {
    id: "tabs",
    defaultValue: "a",
    onValueChange: (details) => log("onValueChange", details),
    onFocusChange: (details) => log("onFocusChange", details),
    orientation: "vertical",
    activationMode: "manual",
    loopFocus: false,
  })
  const api = tabs.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <div {...api.getListProps()}>
        <button {...api.getTriggerProps({ value: "a" })}>A</button>
        <button {...api.getTriggerProps({ value: "b" })}>B</button>
        <button {...api.getTriggerProps({ value: "c", disabled: true })}>C</button>
        <button {...api.getTriggerProps({ value: "d" })}>D</button>
      </div>
      <div {...api.getContentProps({ value: "a" })}>Panel A</div>
      <div {...api.getContentProps({ value: "b" })}>Panel B</div>
      <div {...api.getContentProps({ value: "c" })}>Panel C</div>
      <div {...api.getContentProps({ value: "d" })}>Panel D</div>
    </div>
  )
}

function DeselectableRtlTabs({ log }: { log: Log }) {
  const service = useMachine(tabs.machine, {
    id: "tabs",
    defaultValue: "a",
    onValueChange: (details) => log("onValueChange", details),
    onFocusChange: (details) => log("onFocusChange", details),
    deselectable: true,
    dir: "rtl",
    orientation: "horizontal",
    activationMode: "automatic",
  })
  const api = tabs.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <div {...api.getListProps()}>
        <button {...api.getTriggerProps({ value: "a" })}>A</button>
        <button {...api.getTriggerProps({ value: "b" })}>B</button>
        <button {...api.getTriggerProps({ value: "c", disabled: true })}>C</button>
        <button {...api.getTriggerProps({ value: "d" })}>D</button>
      </div>
      <div {...api.getContentProps({ value: "a" })}>Panel A</div>
      <div {...api.getContentProps({ value: "b" })}>Panel B</div>
      <div {...api.getContentProps({ value: "c" })}>Panel C</div>
      <div {...api.getContentProps({ value: "d" })}>Panel D</div>
    </div>
  )
}

function FixedValueTabs({ log }: { log: Log }) {
  const service = useMachine(tabs.machine, {
    id: "tabs",
    onValueChange: (details) => log("onValueChange", details),
    onFocusChange: (details) => log("onFocusChange", details),
    value: "b",
  })
  const api = tabs.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <span data-testid="api-value">{api.value}</span>
      <div {...api.getListProps()}>
        <button {...api.getTriggerProps({ value: "a" })}>A</button>
        <button {...api.getTriggerProps({ value: "b" })}>B</button>
        <button {...api.getTriggerProps({ value: "c", disabled: true })}>C</button>
        <button {...api.getTriggerProps({ value: "d" })}>D</button>
      </div>
      <div {...api.getContentProps({ value: "a" })}>Panel A</div>
      <div {...api.getContentProps({ value: "b" })}>Panel B</div>
      <div {...api.getContentProps({ value: "c" })}>Panel C</div>
      <div {...api.getContentProps({ value: "d" })}>Panel D</div>
    </div>
  )
}

export default function SpecialisedTabsFixture({ log, kind }: SpecialisedTabsFixtureProps) {
  if (kind === "vertical-manual") return <VerticalManualTabs log={log} />
  if (kind === "deselectable-rtl") return <DeselectableRtlTabs log={log} />
  return <FixedValueTabs log={log} />
}
