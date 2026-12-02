import * as accordion from "@zag-js/accordion"
import * as checkbox from "@zag-js/checkbox"
import * as combobox from "@zag-js/combobox"
import * as dialog from "@zag-js/dialog"
import * as menu from "@zag-js/menu"
import * as popover from "@zag-js/popover"
import { normalizeProps, Portal, useMachine, type PropTypes } from "@zag-js/react"
import * as select from "@zag-js/select"
import * as zagSwitch from "@zag-js/switch"
import * as tabs from "@zag-js/tabs"
import * as toggleGroup from "@zag-js/toggle-group"
import * as tooltip from "@zag-js/tooltip"
import { useId, useMemo, useState } from "react"

import type { FixtureProps } from "./types.ts"

type OnEvent = FixtureProps["onEvent"]

interface Owner {
  label: string
  value: string
}

const owners: Owner[] = [
  { label: "Bosch", value: "bosch" },
  { label: "Bruegel", value: "bruegel" },
  { label: "Goya", value: "goya" },
  { label: "Vermeer", value: "vermeer" },
]

interface Row {
  id: number
  label: string
  owner: Owner
}

type Density = "comfortable" | "compact"

interface Settings {
  showOwner: boolean
  showStatus: boolean
  highlight: boolean
  density: Density
}

const ownerOf = (index: number) => owners[index % owners.length] ?? owners[0]!

function SortSelect({ onEvent }: { onEvent: OnEvent }) {
  const collection = useMemo(
    () =>
      select.collection({
        items: [
          { label: "Name", value: "name" },
          { label: "Owner", value: "owner" },
          { label: "Updated", value: "updated" },
        ],
      }),
    [],
  )
  const service = useMachine(select.machine, {
    id: useId(),
    collection,
    defaultValue: ["name"],
    onValueChange: () => onEvent("select.onValueChange"),
    onOpenChange: () => onEvent("select.onOpenChange"),
  })
  const api = select.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>Sort by</label>
      <div {...api.getControlProps()}>
        <button {...api.getTriggerProps()}>
          <span {...api.getValueTextProps()}>{api.valueAsString}</span>
          <span {...api.getIndicatorProps()}>▾</span>
        </button>
      </div>
      <select {...api.getHiddenSelectProps()}>
        <option value="name">Name</option>
        <option value="owner">Owner</option>
        <option value="updated">Updated</option>
      </select>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <ul {...api.getListProps()}>
              <li {...api.getItemProps({ item: { label: "Name", value: "name" } })}>Name</li>
              <li {...api.getItemProps({ item: { label: "Owner", value: "owner" } })}>Owner</li>
              <li {...api.getItemProps({ item: { label: "Updated", value: "updated" } })}>Updated</li>
            </ul>
          </div>
        </div>
      </Portal>
    </div>
  )
}

function OwnerItem({ api, item }: { api: combobox.Api<PropTypes, Owner>; item: Owner }) {
  return (
    <li {...api.getItemProps({ item })}>
      <span {...api.getItemTextProps({ item })}>{item.label}</span>
      <span {...api.getItemIndicatorProps({ item })}>✓</span>
    </li>
  )
}

function OwnerFilter({ onEvent, onOwnerChange }: { onEvent: OnEvent; onOwnerChange: (owner: string | null) => void }) {
  const [items, setItems] = useState(owners)
  const collection = useMemo(() => combobox.collection({ items }), [items])
  const service = useMachine(combobox.machine, {
    id: useId(),
    collection,
    placeholder: "Any owner",
    onInputValueChange: ({ inputValue }) => {
      onEvent("combobox.onInputValueChange")
      setItems(owners.filter((owner) => owner.label.toLowerCase().includes(inputValue.toLowerCase())))
    },
    onValueChange: ({ value }) => {
      onEvent("combobox.onValueChange")
      onOwnerChange(value[0] ?? null)
    },
    onOpenChange: () => onEvent("combobox.onOpenChange"),
  })
  const api = combobox.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>Owner</label>
      <div {...api.getControlProps()}>
        <input {...api.getInputProps()} />
        <button {...api.getTriggerProps()}>▾</button>
        <button {...api.getClearTriggerProps()}>✕</button>
      </div>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <ul {...api.getListProps()}>
              {items.length === 0 ? <li>No owners</li> : null}
              {items.map((item) => (
                <OwnerItem key={item.value} api={api} item={item} />
              ))}
            </ul>
          </div>
        </div>
      </Portal>
    </div>
  )
}

function RowTooltip({ row, onEvent }: { row: Row; onEvent: OnEvent }) {
  const service = useMachine(tooltip.machine, {
    id: useId(),
    openDelay: 100,
    closeDelay: 100,
    onOpenChange: () => onEvent("tooltip.onOpenChange"),
  })
  const api = tooltip.connect(service, normalizeProps)
  return (
    <>
      <button {...api.getTriggerProps()}>{row.label}</button>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getArrowProps()}>
            <div {...api.getArrowTipProps()} />
          </div>
          <div {...api.getContentProps()}>
            {row.label} belongs to {row.owner.label}
          </div>
        </div>
      </Portal>
    </>
  )
}

function RowMenu({ row, onEvent, onEdit }: { row: Row; onEvent: OnEvent; onEdit: (row: Row) => void }) {
  const service = useMachine(menu.machine, {
    id: useId(),
    onOpenChange: () => onEvent("menu.onOpenChange"),
    onSelect: ({ value }) => {
      onEvent("menu.onSelect")
      if (value === "edit") onEdit(row)
    },
  })
  const api = menu.connect(service, normalizeProps)
  return (
    <>
      <button {...api.getTriggerProps()} aria-label={`Actions for ${row.label}`}>
        ⋯
      </button>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <div {...api.getItemProps({ value: "edit" })}>Edit in dialog</div>
            <div {...api.getItemProps({ value: "duplicate" })}>Duplicate</div>
            <div {...api.getSeparatorProps()} />
            <div {...api.getItemProps({ value: "delete", disabled: row.id % 2 === 1 })}>Delete</div>
          </div>
        </div>
      </Portal>
    </>
  )
}

function RowPopover({ row, onEvent }: { row: Row; onEvent: OnEvent }) {
  const service = useMachine(popover.machine, {
    id: useId(),
    onOpenChange: () => onEvent("popover.onOpenChange"),
    onEscapeKeyDown: () => onEvent("popover.onEscapeKeyDown"),
  })
  const api = popover.connect(service, normalizeProps)
  return (
    <>
      <button {...api.getTriggerProps()} aria-label={`Quick edit ${row.label}`}>
        ✎
      </button>
      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getArrowProps()}>
            <div {...api.getArrowTipProps()} />
          </div>
          <div {...api.getContentProps()}>
            <h2 {...api.getTitleProps()}>Quick edit</h2>
            <p {...api.getDescriptionProps()}>Rename {row.label}.</p>
            <input aria-label="Row name" defaultValue={row.label} />
            <button {...api.getCloseTriggerProps()}>Done</button>
          </div>
        </div>
      </Portal>
    </>
  )
}

function DataRow({
  row,
  settings,
  hidden,
  onEvent,
  onEdit,
}: {
  row: Row
  settings: Settings
  hidden: boolean
  onEvent: OnEvent
  onEdit: (row: Row) => void
}) {
  return (
    <li
      hidden={hidden}
      data-density={settings.density}
      data-highlight={settings.highlight && row.id % 3 === 0 ? "" : undefined}
    >
      <RowTooltip row={row} onEvent={onEvent} />
      {settings.showOwner ? <span>{row.owner.label}</span> : null}
      {settings.showStatus ? <span>{row.id % 2 === 0 ? "Active" : "Draft"}</span> : null}
      <RowPopover row={row} onEvent={onEvent} />
      <RowMenu row={row} onEvent={onEvent} onEdit={onEdit} />
    </li>
  )
}

function SettingCheckbox({
  label,
  checked,
  onCheckedChange,
  onEvent,
}: {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  onEvent: OnEvent
}) {
  const service = useMachine(checkbox.machine, {
    id: useId(),
    defaultChecked: checked,
    onCheckedChange: (details) => {
      onEvent("checkbox.onCheckedChange")
      onCheckedChange(details.checked === true)
    },
  })
  const api = checkbox.connect(service, normalizeProps)
  return (
    <label {...api.getRootProps()}>
      <div {...api.getControlProps()}>
        <span {...api.getIndicatorProps()}>✓</span>
      </div>
      <span {...api.getLabelProps()}>{label}</span>
      <input {...api.getHiddenInputProps()} />
    </label>
  )
}

function SettingSwitch({
  label,
  checked,
  onCheckedChange,
  onEvent,
}: {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  onEvent: OnEvent
}) {
  const service = useMachine(zagSwitch.machine, {
    id: useId(),
    defaultChecked: checked,
    onCheckedChange: (details) => {
      onEvent("switch.onCheckedChange")
      onCheckedChange(details.checked)
    },
  })
  const api = zagSwitch.connect(service, normalizeProps)
  return (
    <label {...api.getRootProps()}>
      <span {...api.getControlProps()}>
        <span {...api.getThumbProps()} />
      </span>
      <span {...api.getLabelProps()}>{label}</span>
      <input {...api.getHiddenInputProps()} />
    </label>
  )
}

function DensityToggle({
  onDensityChange,
  onEvent,
}: {
  onDensityChange: (density: Density) => void
  onEvent: OnEvent
}) {
  const service = useMachine(toggleGroup.machine, {
    id: useId(),
    defaultValue: ["comfortable"],
    deselectable: false,
    onValueChange: ({ value }) => {
      onEvent("toggleGroup.onValueChange")
      onDensityChange(value[0] === "compact" ? "compact" : "comfortable")
    },
  })
  const api = toggleGroup.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()} aria-label="Density">
      <button {...api.getItemProps({ value: "comfortable" })}>Comfortable</button>
      <button {...api.getItemProps({ value: "compact" })}>Compact</button>
    </div>
  )
}

function SettingsPanel({
  settings,
  onSettingsChange,
  onEvent,
}: {
  settings: Settings
  onSettingsChange: (patch: Partial<Settings>) => void
  onEvent: OnEvent
}) {
  const service = useMachine(accordion.machine, {
    id: useId(),
    multiple: true,
    collapsible: true,
    onValueChange: () => onEvent("accordion.onValueChange"),
  })
  const api = accordion.connect(service, normalizeProps)
  return (
    <div {...api.getRootProps()}>
      <div {...api.getItemProps({ value: "columns" })}>
        <h3 {...api.getItemHeaderProps({ value: "columns" })}>
          <button {...api.getItemTriggerProps({ value: "columns" })}>
            Columns<span {...api.getItemIndicatorProps({ value: "columns" })}>›</span>
          </button>
        </h3>
        <div {...api.getItemContentProps({ value: "columns" })}>
          <SettingCheckbox
            label="Owner column"
            checked={settings.showOwner}
            onCheckedChange={(showOwner) => onSettingsChange({ showOwner })}
            onEvent={onEvent}
          />
          <SettingCheckbox
            label="Status column"
            checked={settings.showStatus}
            onCheckedChange={(showStatus) => onSettingsChange({ showStatus })}
            onEvent={onEvent}
          />
        </div>
      </div>
      <div {...api.getItemProps({ value: "display" })}>
        <h3 {...api.getItemHeaderProps({ value: "display" })}>
          <button {...api.getItemTriggerProps({ value: "display" })}>
            Display<span {...api.getItemIndicatorProps({ value: "display" })}>›</span>
          </button>
        </h3>
        <div {...api.getItemContentProps({ value: "display" })}>
          <SettingSwitch
            label="Highlight rows"
            checked={settings.highlight}
            onCheckedChange={(highlight) => onSettingsChange({ highlight })}
            onEvent={onEvent}
          />
          <DensityToggle onDensityChange={(density) => onSettingsChange({ density })} onEvent={onEvent} />
        </div>
      </div>
    </div>
  )
}

function EditDialog({ row, onClose, onEvent }: { row: Row | null; onClose: () => void; onEvent: OnEvent }) {
  const service = useMachine(dialog.machine, {
    id: useId(),
    open: row !== null,
    onOpenChange: ({ open }) => {
      onEvent("dialog.onOpenChange")
      if (!open) onClose()
    },
  })
  const api = dialog.connect(service, normalizeProps)
  return (
    <Portal>
      <div {...api.getBackdropProps()} />
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <h2 {...api.getTitleProps()}>Edit {row?.label}</h2>
          <p {...api.getDescriptionProps()}>Change the row and save.</p>
          <input aria-label="Title" defaultValue={row?.label} />
          <button {...api.getCloseTriggerProps()}>Save</button>
        </div>
      </div>
    </Portal>
  )
}

export default function DashboardRawFixture({ count, onEvent }: FixtureProps) {
  const rows = useMemo(
    () =>
      Array.from({ length: count }, (_, index) => ({ id: index, label: `Row ${index + 1}`, owner: ownerOf(index) })),
    [count],
  )
  const [owner, setOwner] = useState<string | null>(null)
  const [editing, setEditing] = useState<Row | null>(null)
  const [settings, setSettings] = useState<Settings>({
    showOwner: true,
    showStatus: false,
    highlight: false,
    density: "comfortable",
  })
  const onSettingsChange = (patch: Partial<Settings>) => setSettings((current) => ({ ...current, ...patch }))
  const service = useMachine(tabs.machine, {
    id: useId(),
    defaultValue: "rows",
    onValueChange: () => onEvent("tabs.onValueChange"),
  })
  const api = tabs.connect(service, normalizeProps)
  return (
    <div data-fixture="dashboard-raw">
      <button type="button">Outside</button>
      <div role="toolbar" aria-label="Filters">
        <SortSelect onEvent={onEvent} />
        <OwnerFilter onEvent={onEvent} onOwnerChange={setOwner} />
      </div>
      <div {...api.getRootProps()}>
        <div {...api.getListProps()}>
          <button {...api.getTriggerProps({ value: "rows" })}>Rows</button>
          <button {...api.getTriggerProps({ value: "settings" })}>Settings</button>
          <div {...api.getIndicatorProps()} />
        </div>
        <div {...api.getContentProps({ value: "rows" })}>
          <ul aria-label="Rows">
            {rows.map((row) => (
              <DataRow
                key={row.id}
                row={row}
                settings={settings}
                hidden={owner !== null && row.owner.value !== owner}
                onEvent={onEvent}
                onEdit={setEditing}
              />
            ))}
          </ul>
        </div>
        <div {...api.getContentProps({ value: "settings" })}>
          <SettingsPanel settings={settings} onSettingsChange={onSettingsChange} onEvent={onEvent} />
        </div>
      </div>
      <EditDialog row={editing} onClose={() => setEditing(null)} onEvent={onEvent} />
    </div>
  )
}
