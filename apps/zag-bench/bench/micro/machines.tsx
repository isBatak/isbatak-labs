import * as accordion from "@zag-js/accordion"
import * as checkbox from "@zag-js/checkbox"
import * as collapsible from "@zag-js/collapsible"
import * as popover from "@zag-js/popover"
import { normalizeProps, useMachine } from "@zag-js/react"
import * as zagSwitch from "@zag-js/switch"
import * as tabs from "@zag-js/tabs"
import * as toggleGroup from "@zag-js/toggle-group"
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

export function Accordion({ id, onApi, onChange }: MachineProps<accordion.Api>) {
  const service = useMachine(accordion.machine, { id, onValueChange: onChange })
  const api = accordion.connect(service, normalizeProps)
  useLayoutEffect(() => onApi(api))
  return (
    <div {...api.getRootProps()}>
      <div {...api.getItemProps({ value: "shipping" })}>
        <h3 {...api.getItemHeaderProps({ value: "shipping" })}>
          <button {...api.getItemTriggerProps({ value: "shipping" })}>Shipping</button>
        </h3>
        <div {...api.getItemContentProps({ value: "shipping" })}>Shipping details</div>
      </div>
      <div {...api.getItemProps({ value: "returns" })}>
        <h3 {...api.getItemHeaderProps({ value: "returns" })}>
          <button {...api.getItemTriggerProps({ value: "returns" })}>Returns</button>
        </h3>
        <div {...api.getItemContentProps({ value: "returns" })}>Returns details</div>
      </div>
    </div>
  )
}

export function Checkbox({ id, onApi, onChange }: MachineProps<checkbox.Api>) {
  const service = useMachine(checkbox.machine, { id, onCheckedChange: onChange })
  const api = checkbox.connect(service, normalizeProps)
  useLayoutEffect(() => onApi(api))
  return (
    <label {...api.getRootProps()}>
      <div {...api.getControlProps()} />
      <span {...api.getLabelProps()}>Accept</span>
      <input {...api.getHiddenInputProps()} />
    </label>
  )
}

export function Switch({ id, onApi, onChange }: MachineProps<zagSwitch.Api>) {
  const service = useMachine(zagSwitch.machine, { id, onCheckedChange: onChange })
  const api = zagSwitch.connect(service, normalizeProps)
  useLayoutEffect(() => onApi(api))
  return (
    <label {...api.getRootProps()}>
      <input {...api.getHiddenInputProps()} />
      <span {...api.getControlProps()}>
        <span {...api.getThumbProps()} />
      </span>
      <span {...api.getLabelProps()}>Notifications</span>
    </label>
  )
}

export function ToggleGroup({ id, onApi, onChange }: MachineProps<toggleGroup.Api>) {
  const service = useMachine(toggleGroup.machine, { id, onValueChange: onChange })
  const api = toggleGroup.connect(service, normalizeProps)
  useLayoutEffect(() => onApi(api))
  return (
    <div {...api.getRootProps()}>
      <button {...api.getItemProps({ value: "bold" })}>Bold</button>
      <button {...api.getItemProps({ value: "italic" })}>Italic</button>
      <button {...api.getItemProps({ value: "underline" })}>Underline</button>
    </div>
  )
}

export function Collapsible({ id, onApi, onChange }: MachineProps<collapsible.Api>) {
  const service = useMachine(collapsible.machine, { id, onOpenChange: onChange })
  const api = collapsible.connect(service, normalizeProps)
  useLayoutEffect(() => onApi(api))
  return (
    <div {...api.getRootProps()}>
      <button {...api.getTriggerProps()}>Details</button>
      <div {...api.getContentProps()}>Collapsible details</div>
    </div>
  )
}
