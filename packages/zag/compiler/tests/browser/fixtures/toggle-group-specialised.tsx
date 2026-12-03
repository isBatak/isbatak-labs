import { normalizeProps, useMachine } from "@zag-js/react"
import * as toggleGroup from "@zag-js/toggle-group"

import type { FixtureProps, Log } from "../harness.tsx"

export type SpecialisedToggleGroupFixtureProps = FixtureProps & {
  kind: "static-focus" | "disabled"
}

function StaticFocusToggleGroup({ log }: { log: Log }) {
  const service = useMachine(toggleGroup.machine, {
    id: "toggle-group",
    onValueChange: (details) => log("onValueChange", details),
    rovingFocus: false,
    multiple: true,
  })
  const api = toggleGroup.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => api.setValue(["italic"])}>
        Set
      </button>
      <span data-testid="state">
        {JSON.stringify({ root: api.getRootState(), value: api.value, bold: api.getItemState({ value: "bold" }) })}
      </span>
      <div {...api.getRootProps()}>
        <button {...api.getItemProps({ value: "bold" })}>Bold</button>
        <button {...api.getItemProps({ value: "italic" })}>Italic</button>
        <button {...api.getItemProps({ value: "strike", disabled: true })}>Strike</button>
        <button {...api.getItemProps({ value: "underline" })}>Underline</button>
      </div>
      <button type="button">After</button>
    </div>
  )
}

function DisabledToggleGroup({ log }: { log: Log }) {
  const service = useMachine(toggleGroup.machine, {
    id: "toggle-group",
    onValueChange: (details) => log("onValueChange", details),
    disabled: true,
    defaultValue: ["bold"],
  })
  const api = toggleGroup.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => api.setValue(["italic"])}>
        Set
      </button>
      <span data-testid="state">
        {JSON.stringify({ root: api.getRootState(), value: api.value, bold: api.getItemState({ value: "bold" }) })}
      </span>
      <div {...api.getRootProps()}>
        <button {...api.getItemProps({ value: "bold" })}>Bold</button>
        <button {...api.getItemProps({ value: "italic" })}>Italic</button>
      </div>
      <button type="button">After</button>
    </div>
  )
}

export default function SpecialisedToggleGroupFixture({ log, kind }: SpecialisedToggleGroupFixtureProps) {
  if (kind === "static-focus") return <StaticFocusToggleGroup log={log} />
  return <DisabledToggleGroup log={log} />
}
