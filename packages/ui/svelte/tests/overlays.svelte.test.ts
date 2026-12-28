import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { ActionBar } from "../src/components/action-bar"
import { ColorPicker, parseColor } from "../src/components/color-picker"
import { Combobox, createListCollection } from "../src/components/combobox"
import { Command } from "../src/components/command"
import { DatePicker, parseDate } from "../src/components/date-picker"
import { Dialog } from "../src/components/dialog"
import { Drawer } from "../src/components/drawer"
import { Field } from "../src/components/field"
import { Fieldset } from "../src/components/fieldset"
import { Listbox } from "../src/components/listbox"
import { Menu } from "../src/components/menu"
import { NavigationMenu } from "../src/components/navigation-menu"
import { Popover } from "../src/components/popover"
import { Portal } from "../src/components/portal"
import { Presence } from "../src/components/presence"
import { Select } from "../src/components/select"
import { createToaster, Toaster } from "../src/components/toast"
import {
  click as clickElement,
  mount as render,
  reactive,
  settle,
  stubResizeObserver,
  unmountAll,
} from "./mount.svelte"
import Walkthrough from "./tour.svelte"

beforeAll(stubResizeObserver)
afterEach(unmountAll)

const components: Record<string, unknown> = {
  ActionBar,
  ColorPicker,
  Combobox,
  Command,
  DatePicker,
  Dialog,
  Drawer,
  Field,
  Fieldset,
  Listbox,
  Menu,
  NavigationMenu,
  Popover,
  Portal,
  Presence,
  Select,
  Toaster,
}

async function mount(template: string, scope: Record<string, unknown> = {}) {
  const container = render(template, { ...components, ...scope })
  await settle()
  return container
}

const open = (selector: string) => document.querySelectorAll(`${selector}[data-state=open]`).length

function find(text: string) {
  const found = [...document.querySelectorAll<HTMLElement>("body *")].findLast(
    (node) => node.textContent?.trim() === text,
  )
  if (!found) throw new Error(`No element says "${text}"`)
  return found.closest<HTMLElement>("button, [role^=menuitem], [role=option]") ?? found
}

const click = async (text: string) => {
  const element = find(text)
  element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 }))
  element.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, button: 0 }))
  await clickElement(element)
}

async function press(key: string) {
  const target = document.activeElement ?? document.body
  target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }))
  await settle()
}

const fruits = createListCollection({
  items: [
    { label: "Apple", value: "apple" },
    { label: "Pear", value: "pear" },
    { label: "Plum", value: "plum" },
  ],
})

describe("nested overlays", () => {
  it("closes one layer per Escape", async () => {
    await mount(`
      <Dialog.Root>
        <Dialog.Trigger>Open dialog</Dialog.Trigger>
        <Portal>
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Title>Dialog</Dialog.Title>
              <Popover.Root>
                <Popover.Trigger>Open popover</Popover.Trigger>
                <Portal>
                  <Popover.Positioner>
                    <Popover.Content><button type="button">Inside</button></Popover.Content>
                  </Popover.Positioner>
                </Portal>
              </Popover.Root>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    `)
    expect(document.querySelector("[data-dialog-content]")).toBeNull()
    await click("Open dialog")
    await click("Open popover")
    expect([open("[data-dialog-content]"), open("[data-popover-content]")]).toEqual([1, 1])
    await press("Escape")
    expect([open("[data-dialog-content]"), open("[data-popover-content]")]).toEqual([1, 0])
    await press("Escape")
    expect(document.querySelector("[data-dialog-content]")).toBeNull()
  })

  it("keeps a dialog open that a menu item opened, bound with bind:open", async () => {
    const state = reactive({ open: false })
    await mount(
      `
      <Menu.Root>
        <Menu.Trigger>File</Menu.Trigger>
        <Menu.Positioner>
          <Menu.Content><Menu.Item value="rename" onSelect={() => (state.open = true)}>Rename</Menu.Item></Menu.Content>
        </Menu.Positioner>
      </Menu.Root>
      <Dialog.Root bind:open={state.open}>
        <Dialog.Positioner>
          <Dialog.Content><Dialog.Title>New name</Dialog.Title></Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
      `,
      { state },
    )
    await click("File")
    await click("Rename")
    expect([open("[data-menu-content]"), open("[data-dialog-content]")]).toEqual([0, 1])
    await press("Escape")
    expect(state.open).toBe(false)
  })

  it("moves the page back while a stacked drawer is open", async () => {
    await mount(`
      <Drawer.Stack>
        <Drawer.IndentBackground data-back />
        <Drawer.Indent>Page</Drawer.Indent>
        <Drawer.Root>
          <Drawer.Trigger>Open drawer</Drawer.Trigger>
          <Drawer.Positioner><Drawer.Content><Drawer.Title>Drawer</Drawer.Title></Drawer.Content></Drawer.Positioner>
        </Drawer.Root>
      </Drawer.Stack>
    `)
    const active = () => document.querySelector("[data-back]")!.hasAttribute("data-active")
    expect(active()).toBe(false)
    await click("Open drawer")
    expect(active()).toBe(true)
  })

  it("closes an action bar with Escape only", async () => {
    const state = reactive({ open: true })
    await mount(
      `
      <button type="button">Outside</button>
      <ActionBar.Root bind:open={state.open}>
        <ActionBar.Positioner><ActionBar.Content>Two selected</ActionBar.Content></ActionBar.Positioner>
      </ActionBar.Root>
      `,
      { state },
    )
    await click("Outside")
    expect(state.open).toBe(true)
    await press("Escape")
    expect(state.open).toBe(false)
  })
})

describe("menu", () => {
  it("links a menu inside another as its submenu", async () => {
    const onEmail = vi.fn()
    await mount(
      `
      <Menu.Root>
        <Menu.Trigger>File</Menu.Trigger>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Root>
              <Menu.TriggerItem>Share</Menu.TriggerItem>
              <Menu.Positioner>
                <Menu.Content><Menu.Item value="email" onSelect={onEmail}>Email</Menu.Item></Menu.Content>
              </Menu.Positioner>
            </Menu.Root>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>
      `,
      { onEmail },
    )
    await click("File")
    expect(find("Share").getAttribute("role")).toBe("menuitem")
    await click("Share")
    expect(open("[data-menu-content]")).toBe(2)
    await click("Email")
    expect(open("[data-menu-content]")).toBe(0)
    expect(onEmail).toHaveBeenCalledTimes(1)
  })

  it("binds checkbox and radio items", async () => {
    const state = reactive({ wrap: false, sort: "name" })
    await mount(
      `
      <Menu.Root open closeOnSelect={false}>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.CheckboxItem value="wrap" bind:checked={state.wrap}>Wrap</Menu.CheckboxItem>
            <Menu.RadioItemGroup bind:value={state.sort}>
              <Menu.ItemGroupLabel>Sort by</Menu.ItemGroupLabel>
              <Menu.RadioItem value="name">Name</Menu.RadioItem>
              <Menu.RadioItem value="date">Date</Menu.RadioItem>
            </Menu.RadioItemGroup>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>
      `,
      { state },
    )
    const checked = () => ["Wrap", "Name", "Date"].map((text) => find(text).getAttribute("aria-checked"))
    expect(checked()).toEqual(["false", "true", "false"])
    await click("Wrap")
    await click("Date")
    expect({ ...state }).toEqual({ wrap: true, sort: "date" })
    expect(checked()).toEqual(["true", "false", "true"])
    const group = document.querySelector("[role=group]")!
    expect(document.getElementById(group.getAttribute("aria-labelledby")!)!.textContent).toBe("Sort by")
  })

  it("holds the items in a list", async () => {
    await mount(`
      <Menu.Root open>
        <Menu.Positioner><Menu.Content><Menu.Item value="one">One</Menu.Item></Menu.Content></Menu.Positioner>
      </Menu.Root>
    `)
    expect(document.querySelector("[data-menu-content] > [data-menu-list] > [data-menu-item]")).not.toBeNull()
  })
})

describe("navigation menu", () => {
  it("renders the content into the viewport", async () => {
    await mount(`
      <NavigationMenu.Root defaultValue="docs">
        <NavigationMenu.List>
          <NavigationMenu.Item value="docs">
            <NavigationMenu.Trigger>Docs</NavigationMenu.Trigger>
            <NavigationMenu.Content>Guides</NavigationMenu.Content>
          </NavigationMenu.Item>
        </NavigationMenu.List>
        <NavigationMenu.ViewportPositioner><NavigationMenu.Viewport /></NavigationMenu.ViewportPositioner>
      </NavigationMenu.Root>
    `)
    await settle()
    const viewport = document.querySelector("[data-navigation-menu-viewport]")!
    expect(viewport.querySelector("[data-navigation-menu-content]")?.textContent).toBe("Guides")
  })
})

describe("collections", () => {
  it("binds the search in a select", async () => {
    const state = reactive({ query: "a" })
    await mount(`<Select.Root open collection={fruits}><Select.Search bind:value={state.query} /></Select.Root>`, {
      fruits,
      state,
    })
    const input = document.querySelector<HTMLInputElement>("input[type=search]")!
    expect(input.value).toBe("a")
    input.value = "pl"
    input.dispatchEvent(new Event("input", { bubbles: true }))
    await settle()
    expect(state.query).toBe("pl")
  })

  it.each([
    ["one value", false, ["pear"], "Pear"],
    ["several values", true, ["pear", "plum"], "Pear, Plum"],
  ])("binds a select and submits %s", async (_, multiple, next, text) => {
    const state = reactive<{ value: string[] }>({ value: ["apple"] })
    const container = await mount(
      `
      <form>
        <Select.Root name="fruit" {multiple} collection={fruits} bind:value={state.value}>
          <Select.HiddenSelect />
          <Select.Control><Select.Trigger><Select.ValueText placeholder="Pick fruit" /></Select.Trigger></Select.Control>
          <Select.Positioner>
            <Select.Content>
              {#each fruits.items as item (item.value)}
                <Select.Item {item}><Select.ItemText>{item.label}</Select.ItemText></Select.Item>
              {/each}
            </Select.Content>
          </Select.Positioner>
        </Select.Root>
      </form>
      `,
      { fruits, multiple, state },
    )
    const shown = () => [
      new FormData(container.querySelector("form")!).getAll("fruit").filter(Boolean),
      document.querySelector("[data-select-value-text]")!.textContent,
    ]
    expect(shown()).toEqual([["apple"], "Apple"])
    state.value = next
    await settle()
    expect(shown()).toEqual([next, text])
    state.value = []
    await settle()
    expect(shown()).toEqual([[], "Pick fruit"])
  })

  it("submits a combobox and says when nothing matches", async () => {
    const state = reactive({ empty: false })
    const nothing = createListCollection<{ label: string; value: string }>({ items: [] })
    const container = await mount(
      `
      <form>
        <Combobox.Root
          name="fruit"
          multiple
          collection={state.empty ? nothing : fruits}
          defaultValue={["apple", "plum"]}
        >
          <Combobox.HiddenInput />
          <Combobox.Input />
          <Combobox.Positioner>
            <Combobox.Content><Combobox.Empty>No fruit</Combobox.Empty></Combobox.Content>
          </Combobox.Positioner>
        </Combobox.Root>
      </form>
      `,
      { fruits, nothing, state },
    )
    expect(new FormData(container.querySelector("form")!).getAll("fruit")).toEqual(["apple", "plum"])
    const empty = () => document.querySelector("[data-combobox-empty]")!.textContent
    expect(empty()).toBe("")
    state.empty = true
    await settle()
    expect(empty()).toBe("No fruit")
  })

  it("binds a listbox", async () => {
    const state = reactive<{ value: string[] }>({ value: [] })
    await mount(
      `
      <Listbox.Root collection={fruits} bind:value={state.value}>
        <Listbox.ValueText placeholder="None" />
        <Listbox.Content>
          {#each fruits.items as item (item.value)}
            <Listbox.Item {item}><Listbox.ItemText>{item.label}</Listbox.ItemText></Listbox.Item>
          {/each}
        </Listbox.Content>
      </Listbox.Root>
      `,
      { fruits, state },
    )
    const text = () => document.querySelector("[data-listbox-value-text]")!.textContent
    expect(text()).toBe("None")
    await click("Pear")
    expect([[...state.value], text()]).toEqual([["pear"], "Pear"])
  })

  it("runs the highlighted command with Enter", async () => {
    const onSelect = vi.fn()
    await mount(
      `
      <Command.Root collection={fruits} onSelect={(details) => onSelect(details.itemValue)}>
        <Command.Input />
        <Command.List>
          {#each fruits.items as item (item.value)}
            <Command.Item {item}><Command.ItemText text={item.label} /></Command.Item>
          {/each}
        </Command.List>
      </Command.Root>
      `,
      { fruits, onSelect },
    )
    document.querySelector("input")!.focus()
    await press("ArrowDown")
    await press("Enter")
    expect(onSelect.mock.calls).toEqual([["pear"]])
  })
})

describe("pickers in a form", () => {
  it("takes the state of a field and a fieldset", async () => {
    await mount(
      `
      <Field.Root invalid required>
        <Select.Root collection={fruits}>
          <Select.Label>Fruit</Select.Label><Select.Trigger /><Select.HiddenSelect />
        </Select.Root>
      </Field.Root>
      <Field.Root invalid>
        <Combobox.Root collection={fruits}><Combobox.Input /></Combobox.Root>
      </Field.Root>
      <Fieldset.Root disabled>
        <DatePicker.Root><DatePicker.Input /></DatePicker.Root>
        <ColorPicker.Root><ColorPicker.Trigger /></ColorPicker.Root>
      </Fieldset.Root>
      `,
      { fruits },
    )
    expect(document.querySelector<HTMLSelectElement>("select")!.required).toBe(true)
    expect(document.querySelector("[data-select-trigger]")!.hasAttribute("data-invalid")).toBe(true)
    expect(document.querySelector("[data-combobox-input]")!.getAttribute("aria-invalid")).toBe("true")
    expect(document.querySelector<HTMLInputElement>("[data-date-picker-input]")!.disabled).toBe(true)
    expect(document.querySelector<HTMLButtonElement>("[data-color-picker-trigger]")!.disabled).toBe(true)
  })

  it("binds a date and renders each one in the snippet", async () => {
    const state = reactive({ value: [parseDate("2026-03-14")] })
    await mount(
      `
      <DatePicker.Root open selectionMode="multiple" locale="en-GB" timeZone="UTC" bind:value={state.value}>
        <DatePicker.ValueText>
          {#snippet children({ valueAsString, remove })}
            <button type="button" class="chip" onclick={remove}>{valueAsString}</button>
          {/snippet}
        </DatePicker.ValueText>
        <DatePicker.Positioner>
          <DatePicker.Content>
            <DatePicker.View view="day"><DatePicker.Header /><DatePicker.DayTable /></DatePicker.View>
          </DatePicker.Content>
        </DatePicker.Positioner>
      </DatePicker.Root>
      `,
      { state },
    )
    expect(document.querySelector("[data-date-picker-range-text]")!.textContent).toBe("March 2026")
    expect(document.querySelectorAll("tbody td")).toHaveLength(42)
    await click("20")
    expect(state.value.map(String)).toEqual(["2026-03-14", "2026-03-20"])
    await clickElement(document.querySelector<HTMLElement>(".chip")!)
    expect(state.value.map(String)).toEqual(["2026-03-20"])
  })

  it("selects the shown month and year", async () => {
    await mount(
      `
      <DatePicker.Root open defaultFocusedValue={date} locale="en-GB" timeZone="UTC">
        <DatePicker.MonthSelect /><DatePicker.YearSelect />
      </DatePicker.Root>
      `,
      { date: parseDate("2026-03-14") },
    )
    expect([...document.querySelectorAll("select")].map((select) => select.value)).toEqual(["3", "2026"])
  })

  it("shows a color in the format asked for", async () => {
    await mount(
      `
      <ColorPicker.Root defaultValue={color} format="hsla">
        <ColorPicker.ValueText format="hex" />
        <ColorPicker.ChannelSlider channel="alpha"><ColorPicker.ChannelSliderValueText /></ColorPicker.ChannelSlider>
        <ColorPicker.View format="rgba">Never</ColorPicker.View>
        <ColorPicker.FormatSelect />
      </ColorPicker.Root>
      `,
      { color: parseColor("#ff0000") },
    )
    expect(document.querySelector("[data-color-picker-value-text]")!.textContent!.trim()).toBe("#FF0000")
    expect(document.querySelector("[data-color-picker-channel-slider-value-text]")!.textContent!.trim()).toBe("100%")
    expect(document.querySelector("select")!.value).toBe("hsla")
    expect(document.body.textContent).not.toContain("Never")
  })
})

describe("presence", () => {
  it("mounts on the first show and unmounts after hiding", async () => {
    const state = reactive({ present: false })
    await mount(`<Presence present={state.present} lazyMount unmountOnExit data-panel>Panel</Presence>`, { state })
    expect(document.querySelector("[data-panel]")).toBeNull()
    state.present = true
    await settle()
    expect(document.querySelector("[data-panel]")!.textContent).toBe("Panel")
    state.present = false
    await settle()
    expect(document.querySelector("[data-panel]")).toBeNull()
  })
})

describe("portal", () => {
  it("follows its container and stays in place while disabled", async () => {
    const first = document.createElement("div")
    const second = document.createElement("div")
    const state = reactive({ second: false, disabled: false, text: "One" })
    const container = await mount(
      `<Portal container={state.second ? second : first} disabled={state.disabled}>{state.text}</Portal>`,
      { state, first, second },
    )
    const texts = () => [first, second, container].map((node) => node.textContent)
    expect(texts()).toEqual(["One", "", ""])
    state.text = "Two"
    state.second = true
    await settle()
    expect(texts()).toEqual(["", "Two", ""])
    state.disabled = true
    await settle()
    expect(texts()).toEqual(["", "", "Two"])
  })
})

describe("toast", () => {
  it("measures the toast from its content and updates it", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const toaster = createToaster({ placement: "bottom-end" })
    await mount(`<Toaster {toaster} />`, { toaster })
    const id = toaster.create({ title: "Saved", description: "All good" })
    await settle()
    const text = () => document.querySelector("[data-toast-content]")!.textContent!.replace(/\s+/g, " ").trim()
    expect(text()).toBe("Saved All good")
    toaster.update(id!, { title: "Synced" })
    await settle()
    expect(text()).toBe("Synced All good")
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })
})

describe("tour", () => {
  it("walks its steps from the value of useTour", async () => {
    await mount(`<Walkthrough />`, { Walkthrough })
    const title = () => document.querySelector("[data-tour-title]")?.textContent?.trim()
    await click("Start")
    expect(title()).toBe("First")
    await click("Next")
    expect(title()).toBe("Second")
    await click("Back")
    expect(title()).toBe("First")
  })
})
