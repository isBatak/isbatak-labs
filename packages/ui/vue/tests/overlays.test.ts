import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { ref } from "vue"
import { ColorPicker, parseColor } from "../src/components/color-picker"
import { Combobox, createListCollection } from "../src/components/combobox"
import { DatePicker, parseDate } from "../src/components/date-picker"
import { Dialog } from "../src/components/dialog"
import { Field } from "../src/components/field"
import { Fieldset } from "../src/components/fieldset"
import { Listbox } from "../src/components/listbox"
import { Menu } from "../src/components/menu"
import { Menubar } from "../src/components/menubar"
import { Popover } from "../src/components/popover"
import { Portal } from "../src/components/portal"
import { Presence } from "../src/components/presence"
import { Select } from "../src/components/select"
import { createToaster, Toaster } from "../src/components/toast"
import { Tour, useTour } from "../src/components/tour"
import { click as clickElement, mount as render, settle, stubResizeObserver, unmountAll } from "./mount"

beforeAll(stubResizeObserver)
afterEach(unmountAll)

const components = {
  ColorPicker,
  Combobox,
  DatePicker,
  Dialog,
  Field,
  Fieldset,
  Listbox,
  Menu,
  Menubar,
  Popover,
  Portal,
  Presence,
  Select,
  Toaster,
  Tour,
}

async function mount(template: string, state?: Record<string, unknown>) {
  const container = render(template, components, state)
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
      <DialogRoot>
        <DialogTrigger>Open dialog</DialogTrigger>
        <Portal>
          <DialogPositioner>
            <DialogContent>
              <DialogTitle>Dialog</DialogTitle>
              <PopoverRoot>
                <PopoverTrigger>Open popover</PopoverTrigger>
                <Portal>
                  <PopoverPositioner>
                    <PopoverContent><button type="button">Inside</button></PopoverContent>
                  </PopoverPositioner>
                </Portal>
              </PopoverRoot>
            </DialogContent>
          </DialogPositioner>
        </Portal>
      </DialogRoot>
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

  it("keeps a dialog open that a menu item opened, bound with v-model:open", async () => {
    const isOpen = ref(false)
    await mount(
      `
      <MenuRoot>
        <MenuTrigger>File</MenuTrigger>
        <MenuPositioner>
          <MenuContent><MenuItem value="rename" @select="isOpen = true">Rename</MenuItem></MenuContent>
        </MenuPositioner>
      </MenuRoot>
      <DialogRoot v-model:open="isOpen">
        <DialogPositioner>
          <DialogContent><DialogTitle>New name</DialogTitle></DialogContent>
        </DialogPositioner>
      </DialogRoot>
      `,
      { isOpen },
    )
    await click("File")
    await click("Rename")
    expect([open("[data-menu-content]"), open("[data-dialog-content]")]).toEqual([0, 1])
    await press("Escape")
    expect(isOpen.value).toBe(false)
  })
})

describe("menu", () => {
  it("links a menu inside another as its submenu", async () => {
    const onEmail = vi.fn()
    await mount(
      `
      <MenuRoot>
        <MenuTrigger>File</MenuTrigger>
        <MenuPositioner>
          <MenuContent>
            <MenuRoot>
              <MenuTriggerItem>Share</MenuTriggerItem>
              <MenuPositioner>
                <MenuContent><MenuItem value="email" @select="onEmail">Email</MenuItem></MenuContent>
              </MenuPositioner>
            </MenuRoot>
          </MenuContent>
        </MenuPositioner>
      </MenuRoot>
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
    const wrap = ref(false)
    const sort = ref("name")
    await mount(
      `
      <MenuRoot open :close-on-select="false">
        <MenuPositioner>
          <MenuContent>
            <MenuCheckboxItem value="wrap" v-model:checked="wrap">Wrap</MenuCheckboxItem>
            <MenuRadioItemGroup v-model="sort">
              <MenuItemGroupLabel>Sort by</MenuItemGroupLabel>
              <MenuRadioItem value="name">Name</MenuRadioItem>
              <MenuRadioItem value="date">Date</MenuRadioItem>
            </MenuRadioItemGroup>
          </MenuContent>
        </MenuPositioner>
      </MenuRoot>
      `,
      { wrap, sort },
    )
    const checked = () => ["Wrap", "Name", "Date"].map((text) => find(text).getAttribute("aria-checked"))
    expect(checked()).toEqual(["false", "true", "false"])
    await click("Wrap")
    await click("Date")
    expect([wrap.value, sort.value]).toEqual([true, "date"])
    expect(checked()).toEqual(["true", "false", "true"])
    const group = document.querySelector("[role=group]")!
    expect(document.getElementById(group.getAttribute("aria-labelledby")!)!.textContent).toBe("Sort by")
  })

  it("holds the items in a list", async () => {
    await mount(`
      <MenuRoot open>
        <MenuPositioner><MenuContent><MenuItem value="one">One</MenuItem></MenuContent></MenuPositioner>
      </MenuRoot>
    `)
    expect(document.querySelector("[data-menu-content] > [data-menu-list] > [data-menu-item]")).not.toBeNull()
  })
})

describe("collections", () => {
  it("binds the search in a select", async () => {
    const query = ref("a")
    mount(`<SelectRoot open :collection="fruits"><SelectSearch v-model="query" /></SelectRoot>`, { fruits, query })
    const input = document.querySelector<HTMLInputElement>("input[type=search]")!
    expect(input.value).toBe("a")
    input.value = "pl"
    input.dispatchEvent(new Event("input", { bubbles: true }))
    await settle()
    expect(query.value).toBe("pl")
  })

  it("binds a select and submits every value", async () => {
    const value = ref<string[]>(["apple"])
    const container = await mount(
      `
      <form>
        <SelectRoot name="fruit" multiple :collection="fruits" v-model="value">
          <SelectHiddenSelect />
          <SelectControl><SelectTrigger><SelectValueText placeholder="Pick fruit" /></SelectTrigger></SelectControl>
          <SelectPositioner>
            <SelectContent>
              <SelectItem v-for="item in fruits.items" :key="item.value" :item="item">
                <SelectItemText>{{ item.label }}</SelectItemText>
              </SelectItem>
            </SelectContent>
          </SelectPositioner>
        </SelectRoot>
      </form>
      `,
      { fruits, value },
    )
    const submitted = () => new FormData(container.querySelector("form")!).getAll("fruit")
    const text = () => document.querySelector("[data-select-value-text]")!.textContent
    expect([submitted(), text()]).toEqual([["apple"], "Apple"])
    value.value = ["pear", "plum"]
    await settle()
    expect([submitted(), text()]).toEqual([["pear", "plum"], "Pear, Plum"])
    value.value = []
    await settle()
    expect([submitted(), text()]).toEqual([[], "Pick fruit"])
  })

  it("submits a combobox and says when nothing matches", async () => {
    const collection = ref(fruits)
    const container = await mount(
      `
      <form>
        <ComboboxRoot name="fruit" multiple :collection="collection" :default-value="['apple', 'plum']">
          <ComboboxHiddenInput />
          <ComboboxInput />
          <ComboboxPositioner><ComboboxContent><ComboboxEmpty>No fruit</ComboboxEmpty></ComboboxContent></ComboboxPositioner>
        </ComboboxRoot>
      </form>
      `,
      { collection },
    )
    expect(new FormData(container.querySelector("form")!).getAll("fruit")).toEqual(["apple", "plum"])
    const empty = () => document.querySelector("[data-combobox-empty]")!.textContent
    expect(empty()).toBe("")
    collection.value = createListCollection<{ label: string; value: string }>({ items: [] })
    await settle()
    expect(empty()).toBe("No fruit")
  })

  it("binds a listbox", async () => {
    const value = ref<string[]>([])
    await mount(
      `
      <ListboxRoot :collection="fruits" v-model="value">
        <ListboxValueText placeholder="None" />
        <ListboxContent>
          <ListboxItem v-for="item in fruits.items" :key="item.value" :item="item">
            <ListboxItemText>{{ item.label }}</ListboxItemText>
          </ListboxItem>
        </ListboxContent>
      </ListboxRoot>
      `,
      { fruits, value },
    )
    await click("Pear")
    expect(value.value).toEqual(["pear"])
  })
})

describe("pickers in a form", () => {
  it("takes the state of a field and a fieldset", async () => {
    await mount(
      `
      <FieldRoot invalid required>
        <SelectRoot :collection="fruits"><SelectLabel>Fruit</SelectLabel><SelectTrigger /><SelectHiddenSelect /></SelectRoot>
      </FieldRoot>
      <FieldRoot invalid>
        <ComboboxRoot :collection="fruits"><ComboboxInput /></ComboboxRoot>
      </FieldRoot>
      <FieldsetRoot disabled>
        <DatePickerRoot><DatePickerInput /></DatePickerRoot>
        <ColorPickerRoot><ColorPickerTrigger /></ColorPickerRoot>
      </FieldsetRoot>
      `,
      { fruits },
    )
    expect(document.querySelector<HTMLSelectElement>("select")!.required).toBe(true)
    expect(document.querySelector("[data-select-trigger]")!.hasAttribute("data-invalid")).toBe(true)
    expect(document.querySelector("[data-combobox-input]")!.getAttribute("aria-invalid")).toBe("true")
    expect(document.querySelector<HTMLInputElement>("[data-date-picker-input]")!.disabled).toBe(true)
    expect(document.querySelector<HTMLButtonElement>("[data-color-picker-trigger]")!.disabled).toBe(true)
  })

  it("binds a date and renders each one in the slot", async () => {
    const value = ref([parseDate("2026-03-14")])
    await mount(
      `
      <DatePickerRoot open selection-mode="multiple" locale="en-GB" time-zone="UTC" v-model="value">
        <DatePickerValueText v-slot="{ valueAsString, remove }">
          <button type="button" class="chip" @click="remove">{{ valueAsString }}</button>
        </DatePickerValueText>
        <DatePickerPositioner>
          <DatePickerContent><DatePickerView view="day"><DatePickerHeader /><DatePickerDayTable /></DatePickerView></DatePickerContent>
        </DatePickerPositioner>
      </DatePickerRoot>
      `,
      { value },
    )
    expect(document.querySelector("[data-date-picker-range-text]")!.textContent).toBe("March 2026")
    expect(document.querySelectorAll("tbody td")).toHaveLength(42)
    await click("20")
    expect(value.value.map(String)).toEqual(["2026-03-14", "2026-03-20"])
    await clickElement(document.querySelector<HTMLElement>(".chip")!)
    expect(value.value.map(String)).toEqual(["2026-03-20"])
  })

  it("shows a color in the format asked for", async () => {
    await mount(
      `
      <ColorPickerRoot :default-value="color" format="rgba">
        <ColorPickerValueText format="hex" />
        <ColorPickerChannelSlider channel="alpha"><ColorPickerChannelSliderValueText /></ColorPickerChannelSlider>
        <ColorPickerView format="hsla">Never</ColorPickerView>
      </ColorPickerRoot>
      `,
      { color: parseColor("#ff0000") },
    )
    expect(document.querySelector("[data-color-picker-value-text]")!.textContent).toBe("#FF0000")
    expect(document.querySelector("[data-color-picker-channel-slider-value-text]")!.textContent).toBe("100%")
    expect(document.body.textContent).not.toContain("Never")
  })
})

describe("presence", () => {
  it("mounts on the first show and unmounts after hiding", async () => {
    const present = ref(false)
    await mount(`<Presence :present="present" lazyMount unmountOnExit data-panel>Panel</Presence>`, { present })
    expect(document.querySelector("[data-panel]")).toBeNull()
    present.value = true
    await settle()
    expect(document.querySelector("[data-panel]")!.textContent).toBe("Panel")
    present.value = false
    await settle()
    expect(document.querySelector("[data-panel]")).toBeNull()
  })
})

describe("toast", () => {
  it("measures the toast from its content", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const toaster = createToaster({ placement: "bottom-end" })
    await mount(`<Toaster :toaster="toaster" />`, { toaster })
    toaster.create({ title: "Saved", description: "All good" })
    await settle()
    expect(document.querySelector("[data-toast-content]")!.textContent).toBe("SavedAll good")
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })
})

describe("tour", () => {
  it("walks its steps from the value of useTour", async () => {
    render(
      `
      <button type="button" @click="api.start()">Start</button>
      <TourRoot :tour="tour">
        <TourPositioner>
          <TourContent>
            <TourTitle />
            <TourActions v-slot="actions">
              <TourActionTrigger v-for="action in actions" :key="action.label" :action="action" />
            </TourActions>
          </TourContent>
        </TourPositioner>
      </TourRoot>
      `,
      components,
      () => {
        const tour = useTour({
          steps: [
            {
              id: "one",
              type: "dialog",
              title: "First",
              description: "",
              actions: [{ label: "Next", action: "next" }],
            },
            {
              id: "two",
              type: "dialog",
              title: "Second",
              description: "",
              actions: [{ label: "Back", action: "previous" }],
            },
          ],
        })
        return { tour, api: tour.api }
      },
    )
    await settle()
    const title = () => document.querySelector("[data-tour-title]")?.textContent
    await click("Start")
    expect(title()).toBe("First")
    await click("Next")
    expect(title()).toBe("Second")
    await click("Back")
    expect(title()).toBe("First")
  })
})
