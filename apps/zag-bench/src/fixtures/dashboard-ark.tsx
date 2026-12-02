import { Accordion } from "@ark-ui/react/accordion"
import { Checkbox } from "@ark-ui/react/checkbox"
import { Combobox, createListCollection as createComboboxCollection } from "@ark-ui/react/combobox"
import { Dialog } from "@ark-ui/react/dialog"
import { Menu } from "@ark-ui/react/menu"
import { Popover } from "@ark-ui/react/popover"
import { Portal } from "@ark-ui/react/portal"
import { Select, createListCollection as createSelectCollection } from "@ark-ui/react/select"
import { Switch } from "@ark-ui/react/switch"
import { Tabs } from "@ark-ui/react/tabs"
import { ToggleGroup } from "@ark-ui/react/toggle-group"
import { Tooltip } from "@ark-ui/react/tooltip"
import { useMemo, useState } from "react"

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

const sortItems = createSelectCollection({
  items: [
    { label: "Name", value: "name" },
    { label: "Owner", value: "owner" },
    { label: "Updated", value: "updated" },
  ],
})

function SortSelect({ onEvent }: { onEvent: OnEvent }) {
  return (
    <Select.Root
      collection={sortItems}
      defaultValue={["name"]}
      onValueChange={() => onEvent("select.onValueChange")}
      onOpenChange={() => onEvent("select.onOpenChange")}
    >
      <Select.Label>Sort by</Select.Label>
      <Select.Control>
        <Select.Trigger>
          <Select.ValueText />
          <Select.Indicator>▾</Select.Indicator>
        </Select.Trigger>
      </Select.Control>
      <Select.HiddenSelect />
      <Portal>
        <Select.Positioner>
          <Select.Content>
            <Select.List>
              <Select.Item item={{ label: "Name", value: "name" }}>Name</Select.Item>
              <Select.Item item={{ label: "Owner", value: "owner" }}>Owner</Select.Item>
              <Select.Item item={{ label: "Updated", value: "updated" }}>Updated</Select.Item>
            </Select.List>
          </Select.Content>
        </Select.Positioner>
      </Portal>
    </Select.Root>
  )
}

function OwnerFilter({ onEvent, onOwnerChange }: { onEvent: OnEvent; onOwnerChange: (owner: string | null) => void }) {
  const [items, setItems] = useState(owners)
  const collection = useMemo(() => createComboboxCollection({ items }), [items])
  return (
    <Combobox.Root
      collection={collection}
      placeholder="Any owner"
      onInputValueChange={({ inputValue }) => {
        onEvent("combobox.onInputValueChange")
        setItems(owners.filter((owner) => owner.label.toLowerCase().includes(inputValue.toLowerCase())))
      }}
      onValueChange={({ value }) => {
        onEvent("combobox.onValueChange")
        onOwnerChange(value[0] ?? null)
      }}
      onOpenChange={() => onEvent("combobox.onOpenChange")}
    >
      <Combobox.Label>Owner</Combobox.Label>
      <Combobox.Control>
        <Combobox.Input />
        <Combobox.Trigger>▾</Combobox.Trigger>
        <Combobox.ClearTrigger>✕</Combobox.ClearTrigger>
      </Combobox.Control>
      <Portal>
        <Combobox.Positioner>
          <Combobox.Content>
            <Combobox.Empty>No owners</Combobox.Empty>
            <Combobox.List>
              {items.map((item) => (
                <Combobox.Item key={item.value} item={item}>
                  <Combobox.ItemText>{item.label}</Combobox.ItemText>
                  <Combobox.ItemIndicator>✓</Combobox.ItemIndicator>
                </Combobox.Item>
              ))}
            </Combobox.List>
          </Combobox.Content>
        </Combobox.Positioner>
      </Portal>
    </Combobox.Root>
  )
}

function RowTooltip({ row, onEvent }: { row: Row; onEvent: OnEvent }) {
  return (
    <Tooltip.Root openDelay={100} closeDelay={100} onOpenChange={() => onEvent("tooltip.onOpenChange")}>
      <Tooltip.Trigger>{row.label}</Tooltip.Trigger>
      <Portal>
        <Tooltip.Positioner>
          <Tooltip.Arrow>
            <Tooltip.ArrowTip />
          </Tooltip.Arrow>
          <Tooltip.Content>
            {row.label} belongs to {row.owner.label}
          </Tooltip.Content>
        </Tooltip.Positioner>
      </Portal>
    </Tooltip.Root>
  )
}

function RowMenu({ row, onEvent, onEdit }: { row: Row; onEvent: OnEvent; onEdit: (row: Row) => void }) {
  return (
    <Menu.Root
      onOpenChange={() => onEvent("menu.onOpenChange")}
      onSelect={({ value }) => {
        onEvent("menu.onSelect")
        if (value === "edit") onEdit(row)
      }}
    >
      <Menu.Trigger aria-label={`Actions for ${row.label}`}>⋯</Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item value="edit">Edit in dialog</Menu.Item>
            <Menu.Item value="duplicate">Duplicate</Menu.Item>
            <Menu.Separator />
            <Menu.Item value="delete" disabled={row.id % 2 === 1}>
              Delete
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  )
}

function RowPopover({ row, onEvent }: { row: Row; onEvent: OnEvent }) {
  return (
    <Popover.Root
      onOpenChange={() => onEvent("popover.onOpenChange")}
      onEscapeKeyDown={() => onEvent("popover.onEscapeKeyDown")}
    >
      <Popover.Trigger aria-label={`Quick edit ${row.label}`}>✎</Popover.Trigger>
      <Portal>
        <Popover.Positioner>
          <Popover.Arrow>
            <Popover.ArrowTip />
          </Popover.Arrow>
          <Popover.Content>
            <Popover.Title>Quick edit</Popover.Title>
            <Popover.Description>Rename {row.label}.</Popover.Description>
            <input aria-label="Row name" defaultValue={row.label} />
            <Popover.CloseTrigger>Done</Popover.CloseTrigger>
          </Popover.Content>
        </Popover.Positioner>
      </Portal>
    </Popover.Root>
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
  return (
    <Checkbox.Root
      defaultChecked={checked}
      onCheckedChange={(details) => {
        onEvent("checkbox.onCheckedChange")
        onCheckedChange(details.checked === true)
      }}
    >
      <Checkbox.Control>
        <Checkbox.Indicator>✓</Checkbox.Indicator>
      </Checkbox.Control>
      <Checkbox.Label>{label}</Checkbox.Label>
      <Checkbox.HiddenInput />
    </Checkbox.Root>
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
  return (
    <Switch.Root
      defaultChecked={checked}
      onCheckedChange={(details) => {
        onEvent("switch.onCheckedChange")
        onCheckedChange(details.checked)
      }}
    >
      <Switch.Control>
        <Switch.Thumb />
      </Switch.Control>
      <Switch.Label>{label}</Switch.Label>
      <Switch.HiddenInput />
    </Switch.Root>
  )
}

function DensityToggle({
  onDensityChange,
  onEvent,
}: {
  onDensityChange: (density: Density) => void
  onEvent: OnEvent
}) {
  return (
    <ToggleGroup.Root
      aria-label="Density"
      defaultValue={["comfortable"]}
      deselectable={false}
      onValueChange={({ value }) => {
        onEvent("toggleGroup.onValueChange")
        onDensityChange(value[0] === "compact" ? "compact" : "comfortable")
      }}
    >
      <ToggleGroup.Item value="comfortable">Comfortable</ToggleGroup.Item>
      <ToggleGroup.Item value="compact">Compact</ToggleGroup.Item>
    </ToggleGroup.Root>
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
  return (
    <Accordion.Root multiple collapsible onValueChange={() => onEvent("accordion.onValueChange")}>
      <Accordion.Item value="columns">
        <Accordion.ItemTrigger>
          Columns<Accordion.ItemIndicator>›</Accordion.ItemIndicator>
        </Accordion.ItemTrigger>
        <Accordion.ItemContent>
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
        </Accordion.ItemContent>
      </Accordion.Item>
      <Accordion.Item value="display">
        <Accordion.ItemTrigger>
          Display<Accordion.ItemIndicator>›</Accordion.ItemIndicator>
        </Accordion.ItemTrigger>
        <Accordion.ItemContent>
          <SettingSwitch
            label="Highlight rows"
            checked={settings.highlight}
            onCheckedChange={(highlight) => onSettingsChange({ highlight })}
            onEvent={onEvent}
          />
          <DensityToggle onDensityChange={(density) => onSettingsChange({ density })} onEvent={onEvent} />
        </Accordion.ItemContent>
      </Accordion.Item>
    </Accordion.Root>
  )
}

function EditDialog({ row, onClose, onEvent }: { row: Row | null; onClose: () => void; onEvent: OnEvent }) {
  return (
    <Dialog.Root
      open={row !== null}
      onOpenChange={({ open }) => {
        onEvent("dialog.onOpenChange")
        if (!open) onClose()
      }}
    >
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <Dialog.Title>Edit {row?.label}</Dialog.Title>
            <Dialog.Description>Change the row and save.</Dialog.Description>
            <input aria-label="Title" defaultValue={row?.label} />
            <Dialog.CloseTrigger>Save</Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

export default function DashboardArkFixture({ count, onEvent }: FixtureProps) {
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
  return (
    <div data-fixture="dashboard-ark">
      <button type="button">Outside</button>
      <div role="toolbar" aria-label="Filters">
        <SortSelect onEvent={onEvent} />
        <OwnerFilter onEvent={onEvent} onOwnerChange={setOwner} />
      </div>
      <Tabs.Root defaultValue="rows" onValueChange={() => onEvent("tabs.onValueChange")}>
        <Tabs.List>
          <Tabs.Trigger value="rows">Rows</Tabs.Trigger>
          <Tabs.Trigger value="settings">Settings</Tabs.Trigger>
          <Tabs.Indicator />
        </Tabs.List>
        <Tabs.Content value="rows">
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
        </Tabs.Content>
        <Tabs.Content value="settings">
          <SettingsPanel settings={settings} onSettingsChange={onSettingsChange} onEvent={onEvent} />
        </Tabs.Content>
      </Tabs.Root>
      <EditDialog row={editing} onClose={() => setEditing(null)} onEvent={onEvent} />
    </div>
  )
}
