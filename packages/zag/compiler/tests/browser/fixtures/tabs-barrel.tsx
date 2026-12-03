import type { FixtureProps } from "../harness.tsx"
import { normalizeProps, useMachine } from "./barrels/index.ts"
import * as tabs from "./barrels/tabs.ts"

export type TabsBarrelFixtureProps = FixtureProps & Omit<Partial<tabs.Props>, "id">

export default function TabsBarrelFixture({ log, ...props }: TabsBarrelFixtureProps) {
  const service = useMachine(tabs.machine, {
    id: "tabs",
    defaultValue: "a",
    onValueChange: (details) => log("onValueChange", details),
    onFocusChange: (details) => log("onFocusChange", details),
    ...props,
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
