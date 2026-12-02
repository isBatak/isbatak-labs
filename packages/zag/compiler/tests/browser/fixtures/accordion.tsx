import * as accordion from "@zag-js/accordion"
import { normalizeProps, useMachine } from "@zag-js/react"

import type { FixtureProps } from "../harness.tsx"

export type AccordionFixtureProps = FixtureProps & Omit<Partial<accordion.Props>, "id">

export default function AccordionFixture({ log, ...props }: AccordionFixtureProps) {
  const service = useMachine(accordion.machine, {
    id: "accordion",
    onValueChange: (details) => log("onValueChange", details),
    onFocusChange: (details) => log("onFocusChange", details),
    ...props,
  })
  const api = accordion.connect(service, normalizeProps)
  return (
    <div>
      <button type="button" onClick={() => api.setValue(["b", "d"])}>
        Set B and D
      </button>
      <span data-testid="focused-value">{String(api.focusedValue)}</span>
      <div {...api.getRootProps()}>
        <div {...api.getItemProps({ value: "a" })}>
          <h3 {...api.getItemHeaderProps({ value: "a" })}>
            <button {...api.getItemTriggerProps({ value: "a" })}>
              A<span {...api.getItemIndicatorProps({ value: "a" })}>›</span>
            </button>
          </h3>
          <div {...api.getItemContentProps({ value: "a" })}>Panel A</div>
        </div>
        <div {...api.getItemProps({ value: "b" })}>
          <h3 {...api.getItemHeaderProps({ value: "b" })}>
            <button {...api.getItemTriggerProps({ value: "b" })}>
              B<span {...api.getItemIndicatorProps({ value: "b" })}>›</span>
            </button>
          </h3>
          <div {...api.getItemContentProps({ value: "b" })}>Panel B</div>
        </div>
        <div {...api.getItemProps({ value: "c", disabled: true })}>
          <h3 {...api.getItemHeaderProps({ value: "c", disabled: true })}>
            <button {...api.getItemTriggerProps({ value: "c", disabled: true })}>
              C<span {...api.getItemIndicatorProps({ value: "c", disabled: true })}>›</span>
            </button>
          </h3>
          <div {...api.getItemContentProps({ value: "c", disabled: true })}>Panel C</div>
        </div>
        <div {...api.getItemProps({ value: "d" })}>
          <h3 {...api.getItemHeaderProps({ value: "d" })}>
            <button {...api.getItemTriggerProps({ value: "d" })}>
              D<span {...api.getItemIndicatorProps({ value: "d" })}>›</span>
            </button>
          </h3>
          <div {...api.getItemContentProps({ value: "d" })}>Panel D</div>
        </div>
      </div>
    </div>
  )
}
