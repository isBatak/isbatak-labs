import * as popover from "@zag-js/popover"
import { normalizeProps, useMachine } from "@zag-js/react"
import * as tabs from "@zag-js/tabs"
import * as tooltip from "@zag-js/tooltip"
import { useLayoutEffect } from "react"

export interface MachineProps<Api> {
  id: string
  onApi: (api: Api) => void
  onChange: () => void
}

export function Tabs({ id, onApi, onChange }: MachineProps<tabs.Api>) {
  const service = useMachine(tabs.machine, { id, defaultValue: "overview", onValueChange: onChange })
  const api = tabs.connect(service, normalizeProps)
  useLayoutEffect(() => onApi(api))
  return (
    <div {...api.getRootProps()}>
      <div {...api.getListProps()}>
        <button {...api.getTriggerProps({ value: "overview" })}>Overview</button>
        <button {...api.getTriggerProps({ value: "activity" })}>Activity</button>
        <button {...api.getTriggerProps({ value: "settings" })}>Settings</button>
        <div {...api.getIndicatorProps()} />
      </div>
      <div {...api.getContentProps({ value: "overview" })}>Overview panel</div>
      <div {...api.getContentProps({ value: "activity" })}>Activity panel</div>
      <div {...api.getContentProps({ value: "settings" })}>Settings panel</div>
    </div>
  )
}

export function Popover({ id, onApi, onChange }: MachineProps<popover.Api>) {
  const service = useMachine(popover.machine, { id, onOpenChange: onChange })
  const api = popover.connect(service, normalizeProps)
  useLayoutEffect(() => onApi(api))
  return (
    <div>
      <button {...api.getTriggerProps()}>Edit</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <h2 {...api.getTitleProps()}>Edit row</h2>
          <button {...api.getCloseTriggerProps()}>Close</button>
        </div>
      </div>
    </div>
  )
}

export function Tooltip({ id, onApi, onChange }: MachineProps<tooltip.Api>) {
  const service = useMachine(tooltip.machine, { id, onOpenChange: onChange })
  const api = tooltip.connect(service, normalizeProps)
  useLayoutEffect(() => onApi(api))
  return (
    <div>
      <button {...api.getTriggerProps()}>Row</button>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>Details for row</div>
      </div>
    </div>
  )
}
