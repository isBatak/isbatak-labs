import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { nextTick, ref } from "vue"
import { AngleSlider } from "../src/components/angle-slider"
import { Autocomplete, createListCollection } from "../src/components/autocomplete"
import { Checkbox } from "../src/components/checkbox"
import { DateInput, parseDate } from "../src/components/date-input"
import { DatePicker } from "../src/components/date-picker"
import { Editable } from "../src/components/editable"
import { Field } from "../src/components/field"
import { Fieldset } from "../src/components/fieldset"
import { FileUpload } from "../src/components/file-upload"
import { Input } from "../src/components/input"
import { NativeSelect } from "../src/components/native-select"
import { NumberInput } from "../src/components/number-input"
import { PasswordInput } from "../src/components/password-input"
import { PinInput } from "../src/components/pin-input"
import { QueryInput } from "../src/components/query-input"
import { RadioGroup } from "../src/components/radio-group"
import { RatingGroup } from "../src/components/rating-group"
import { ScrollPicker } from "../src/components/scroll-picker"
import { SearchInput, useSearchInput } from "../src/components/search-input"
import { SignaturePad } from "../src/components/signature-pad"
import { Slider } from "../src/components/slider"
import { Switch } from "../src/components/switch"
import { TagsInput } from "../src/components/tags-input"
import { Textarea } from "../src/components/textarea"
import { TimeInput } from "../src/components/time-input"
import { click, mount as render, settle, stubResizeObserver, unmountAll } from "./mount"

beforeAll(() => {
  stubResizeObserver()
  Element.prototype.scrollTo = function (this: Element, options?: ScrollToOptions | number) {
    this.scrollTop = typeof options === "object" ? (options.top ?? 0) : 0
    this.dispatchEvent(new Event("scroll"))
    this.dispatchEvent(new Event("scrollend"))
  }
})
afterEach(unmountAll)

const components = {
  AngleSlider,
  Autocomplete,
  Checkbox,
  DateInput,
  DatePicker,
  Editable,
  Field,
  Fieldset,
  FileUpload,
  Input,
  NativeSelect,
  NumberInput,
  PasswordInput,
  PinInput,
  QueryInput,
  RadioGroup,
  RatingGroup,
  ScrollPicker,
  SearchInput,
  SignaturePad,
  Slider,
  Switch,
  TagsInput,
  Textarea,
  TimeInput,
}

async function mount(template: string, state?: Record<string, unknown>) {
  const container = render(template, components, state)
  await settle()
  return container
}

async function type(input: HTMLInputElement | HTMLTextAreaElement, value: string) {
  input.focus()
  input.value = value
  input.dispatchEvent(new Event("input", { bubbles: true }))
  await settle()
}

const controls = `
  <Input name="input" defaultValue="a" />
  <Textarea name="textarea" defaultValue="b" />
  <NativeSelectRoot><NativeSelectField name="native"><option value="c">C</option></NativeSelectField></NativeSelectRoot>
  <CheckboxRoot name="checkbox" default-checked><CheckboxHiddenInput /></CheckboxRoot>
  <SwitchRoot name="switch" default-checked><SwitchHiddenInput /></SwitchRoot>
  <RadioGroupRoot name="radio" default-value="one">
    <RadioGroupItem value="one"><RadioGroupItemHiddenInput /></RadioGroupItem>
  </RadioGroupRoot>
  <SliderRoot name="slider" :default-value="[30]"><SliderControl><SliderThumbs /></SliderControl></SliderRoot>
  <AngleSliderRoot name="angle" :default-value="90"><AngleSliderHiddenInput /></AngleSliderRoot>
  <NumberInputRoot name="number" :default-value="7"><NumberInputInput /><NumberInputHiddenInput /></NumberInputRoot>
  <PinInputRoot name="pin" :count="2" :default-value="['1', '2']">
    <PinInputInput :index="0" /><PinInputInput :index="1" /><PinInputHiddenInput />
  </PinInputRoot>
  <PasswordInputRoot name="password"><PasswordInputInput defaultValue="secret" /></PasswordInputRoot>
  <RatingGroupRoot name="rating" :default-value="3"><RatingGroupHiddenInput /></RatingGroupRoot>
  <TagsInputRoot name="tags" :default-value="['x', 'y']"><TagsInputHiddenInput /></TagsInputRoot>
  <EditableRoot name="editable" default-value="text">
    <EditablePreview /><EditableInput /><EditableHiddenInput />
  </EditableRoot>
  <SignaturePadRoot name="signature" :default-paths="['M0 0']"><SignaturePadHiddenInput value="signed" /></SignaturePadRoot>
  <DateInputRoot name="date" :default-value="[date]"><DateInputHiddenInput /></DateInputRoot>
  <DatePickerRoot name="picked" :default-value="[date]"><DatePickerDateInput /></DatePickerRoot>
  <AutocompleteRoot name="autocomplete" :collection="frameworks" default-value="rea"><AutocompleteInput /></AutocompleteRoot>
  <QueryInputRoot name="query" :collection="frameworks" default-value="is:open"><QueryInputInput /></QueryInputRoot>
  <ScrollPickerRoot name="scroll" :collection="frameworks" default-value="vue"><ScrollPickerHiddenInput /></ScrollPickerRoot>
  <TimeInputRoot name="time" default-value="17:45"><TimeInputHiddenInput /></TimeInputRoot>
`
const date = parseDate("2026-01-02")
const frameworks = createListCollection({ items: ["react", "vue"] })

const entriesOf = (container: HTMLElement) => {
  const data = new FormData(container.querySelector("form")!)
  return Object.fromEntries([...new Set(data.keys())].map((key) => [key, data.getAll(key)]))
}

describe("forms", () => {
  it("submits every control under its name", async () => {
    const container = await mount(`<form>${controls}</form>`, { date, frameworks })
    expect(entriesOf(container)).toEqual({
      input: ["a"],
      textarea: ["b"],
      native: ["c"],
      checkbox: ["on"],
      switch: ["on"],
      radio: ["one"],
      slider: ["30"],
      angle: ["90"],
      number: ["7"],
      pin: ["12"],
      password: ["secret"],
      rating: ["3"],
      tags: ["x", "y"],
      editable: ["text"],
      signature: ["signed"],
      date: ["1/2/2026"],
      picked: ["1/2/2026"],
      autocomplete: ["rea"],
      query: ["is:open"],
      scroll: ["vue"],
      time: ["17:45"],
    })
  })

  it("submits nothing from a disabled fieldset", async () => {
    const container = await mount(`<form><FieldsetRoot disabled>${controls}</FieldsetRoot></form>`, {
      date,
      frameworks,
    })
    expect(entriesOf(container)).toEqual({})
    expect(container.querySelector("[data-switch-root]")?.hasAttribute("data-disabled")).toBe(true)
    expect(container.querySelector("[data-editable-root]")?.hasAttribute("data-disabled")).toBe(true)
  })
})

describe("field", () => {
  it("labels, describes and invalidates the control inside", async () => {
    const container = await mount(`
      <FieldRoot invalid required>
        <FieldLabel>Amount <FieldRequiredIndicator /><FieldOptionalText /></FieldLabel>
        <NumberInputRoot><NumberInputInput /></NumberInputRoot>
        <FieldErrorText>Too high</FieldErrorText>
      </FieldRoot>
    `)
    const input = container.querySelector("input")!
    expect(container.querySelector("label")!.htmlFor).toBe(input.id)
    expect(container.querySelector("label")!.textContent).toBe("Amount *")
    expect(input.getAttribute("aria-invalid")).toBe("true")
    expect(input.required).toBe(true)
    expect(input.getAttribute("aria-describedby")).toBe(container.querySelector("[data-field-error-text]")!.id)
  })

  it("gives the input, textarea and select their state", async () => {
    for (const control of ["<Input />", "<Textarea />", "<NativeSelectRoot><NativeSelectField /></NativeSelectRoot>"]) {
      const container = await mount(`<FieldRoot disabled><FieldLabel>Name</FieldLabel>${control}</FieldRoot>`)
      const element = container.querySelector<HTMLInputElement>("input, textarea, select")!
      expect(element.disabled).toBe(true)
      expect(container.querySelector("label")!.htmlFor).toBe(element.id)
    }
  })
})

describe("v-model", () => {
  it("binds text controls both ways", async () => {
    const text = ref("one")
    const container = await mount(`<Input v-model="text" /><Textarea v-model="text" />`, { text })
    const input = container.querySelector("input")!
    const textarea = container.querySelector("textarea")!
    expect([input.value, textarea.value]).toEqual(["one", "one"])
    await type(input, "two")
    expect([text.value, textarea.value]).toEqual(["two", "two"])
  })

  it("binds a native select", async () => {
    const value = ref("b")
    const container = await mount(
      `<NativeSelectRoot><NativeSelectField v-model="value"><option value="a" /><option value="b" /></NativeSelectField></NativeSelectRoot>`,
      { value },
    )
    const select = container.querySelector("select")!
    expect(select.value).toBe("b")
    select.value = "a"
    select.dispatchEvent(new Event("input", { bubbles: true }))
    await settle()
    expect(value.value).toBe("a")
  })

  it("binds a checkbox, a switch, a radio group and a checkbox group", async () => {
    const state = { checked: ref(false), on: ref(true), choice: ref("a"), values: ref(["x"]) }
    const container = await mount(
      `
        <CheckboxRoot v-model="checked"><CheckboxControl /><CheckboxHiddenInput /></CheckboxRoot>
        <SwitchRoot v-model="on"><SwitchHiddenInput /></SwitchRoot>
        <RadioGroupRoot v-model="choice">
          <RadioGroupItem value="a"><RadioGroupItemHiddenInput /></RadioGroupItem>
          <RadioGroupItem value="b"><RadioGroupItemHiddenInput /></RadioGroupItem>
        </RadioGroupRoot>
        <CheckboxGroup v-model="values"><CheckboxRoot value="y"><CheckboxHiddenInput /></CheckboxRoot></CheckboxGroup>
      `,
      state,
    )
    const inputs = [...container.querySelectorAll("input")]
    await click(inputs[0]!)
    await click(inputs[1]!)
    await click(inputs[3]!)
    await click(inputs[4]!)
    expect([state.checked.value, state.on.value, state.choice.value, state.values.value]).toEqual([
      true,
      false,
      "b",
      ["x", "y"],
    ])
    expect(inputs.map((input) => input.checked)).toEqual([true, false, false, true, true])
    state.checked.value = false
    await settle()
    expect(inputs[0]!.checked).toBe(false)
  })

  it("binds the saved text of an editable, and whether it is being edited", async () => {
    const text = ref("one")
    const editing = ref(false)
    const container = await mount(
      `<EditableRoot v-model="text" v-model:edit="editing">
        <EditablePreview /><EditableInput /><EditableEditTrigger /><EditableSubmitTrigger />
      </EditableRoot>`,
      { text, editing },
    )
    await click(container.querySelector("[data-editable-edit-trigger]")!)
    expect(editing.value).toBe(true)
    await type(container.querySelector("input")!, "two")
    expect(text.value).toBe("one")
    await click(container.querySelector("[data-editable-submit-trigger]")!)
    expect([text.value, editing.value]).toEqual(["two", false])
    expect(container.querySelector("[data-editable-preview]")!.textContent).toBe("two")
  })

  it("binds accepted files", async () => {
    const files = ref([new File(["a"], "a.txt")])
    const container = await mount(
      `<FileUploadRoot v-model="files"><FileUploadList clearable show-size /></FileUploadRoot>`,
      { files },
    )
    expect(container.querySelector("[data-file-upload-item-name]")!.textContent).toBe("a.txt")
    await click(container.querySelector("button")!)
    expect(files.value).toEqual([])
  })
})

describe("editable", () => {
  it("shows markup as text", async () => {
    const container = await mount(`<EditableRoot default-value="<b>x</b>"><EditablePreview /></EditableRoot>`)
    expect(container.querySelector("b")).toBeNull()
    expect(container.querySelector("[data-editable-preview]")!.textContent).toBe("<b>x</b>")
  })
})

describe("tags input", () => {
  it("edits a tag on double click", async () => {
    const tags = ref(["react", "vue"])
    const container = await mount(
      `<TagsInputRoot v-model="tags" editable>
        <TagsInputItem v-for="(tag, index) in tags" :key="index" :index="index" :value="tag">
          <TagsInputItemPreview><TagsInputItemText>{{ tag }}</TagsInputItemText></TagsInputItemPreview>
          <TagsInputItemInput />
        </TagsInputItem>
        <TagsInputInput />
      </TagsInputRoot>`,
      { tags },
    )
    container
      .querySelector("[data-tags-input-item-preview]")!
      .dispatchEvent(new MouseEvent("dblclick", { bubbles: true }))
    await settle()
    const input = container.querySelector<HTMLInputElement>("[data-tags-input-item-input]")!
    expect(input.hidden).toBe(false)
    await type(input, "solid")
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }))
    await settle()
    expect(tags.value).toEqual(["solid", "vue"])
  })
})

describe("password input", () => {
  it("keeps the typed text when it is shown", async () => {
    const container = await mount(
      `<PasswordInputRoot><PasswordInputInput defaultValue="old" /><PasswordInputVisibilityTrigger /></PasswordInputRoot>`,
    )
    const input = container.querySelector("input")!
    await type(input, "new")
    await click(container.querySelector("button")!)
    expect([input.type, input.value]).toEqual(["text", "new"])
  })
})

describe("checkbox group", () => {
  it("runs the checkbox's own handler and disables the rest at the limit", async () => {
    const onCheckedChange = vi.fn()
    const onValueChange = vi.fn()
    const container = await mount(
      `<CheckboxGroup :max-selected-values="1" @value-change="onValueChange">
        <CheckboxRoot value="one" @checked-change="onCheckedChange"><CheckboxHiddenInput /></CheckboxRoot>
        <CheckboxRoot value="two"><CheckboxHiddenInput /></CheckboxRoot>
      </CheckboxGroup>`,
      { onCheckedChange, onValueChange },
    )
    const [one, two] = container.querySelectorAll("input")
    one!.click()
    await nextTick()
    await settle()
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["one"])
    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect([one!.checked, one!.disabled, two!.disabled]).toEqual([true, false, true])
  })
})

describe("search input", () => {
  it("binds the value, submits it and clears it", async () => {
    const value = ref("tabs")
    const container = await mount(
      `<form>
        <SearchInputRoot name="query" v-model="value">
          <SearchInputInput placeholder="Search" /><SearchInputClearTrigger>Clear</SearchInputClearTrigger>
        </SearchInputRoot>
      </form>`,
      { value },
    )
    const input = container.querySelector("input")!
    const submitted = () => new FormData(container.querySelector("form")!).get("query")
    expect([input.placeholder, submitted()]).toEqual(["Search", "tabs"])
    await type(input, "toast")
    expect(value.value).toBe("toast")
    await click(container.querySelector("button")!)
    expect([value.value, submitted()]).toEqual(["", ""])
  })

  it("is driven from outside through RootProvider", async () => {
    const container = render(
      `<button @click="api.setValue('menu')">{{ api.value }}</button>
      <SearchInputRootProvider :value="search"><SearchInputInput /></SearchInputRootProvider>`,
      components,
      () => {
        const search = useSearchInput({ defaultValue: "tabs" })
        return { search, api: search.api }
      },
    )
    const button = container.querySelector("button")!
    expect(button.textContent).toBe("tabs")
    await click(button)
    expect([button.textContent, container.querySelector("input")!.value]).toEqual(["menu", "menu"])
  })
})

async function typeInto(segment: HTMLElement, text: string) {
  segment.focus()
  for (const data of text) {
    const event = new InputEvent("beforeinput", { data, inputType: "insertText", bubbles: true, cancelable: true })
    document.activeElement!.dispatchEvent(event)
    await settle()
  }
}

const segmentsOf = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("[role=spinbutton]")]

const partsOf = (part: string) => [...document.querySelectorAll<HTMLElement>(`[data-${part}]`)]

describe("time input", () => {
  it("reports the typed time and submits it", async () => {
    const onValueChange = vi.fn()
    const container = await mount(
      `
      <form><TimeInputRoot name="time" locale="en-US" @value-change="onValueChange">
        <TimeInputControl><TimeInputSegmentGroup><TimeInputSegments /></TimeInputSegmentGroup></TimeInputControl>
        <TimeInputHiddenInput />
      </TimeInputRoot></form>
    `,
      { onValueChange },
    )
    expect(entriesOf(container)).toEqual({ time: [""] })
    await typeInto(segmentsOf(container)[0]!, "0745p")
    expect(onValueChange).toHaveBeenLastCalledWith({ value: "19:45" })
    expect(entriesOf(container)).toEqual({ time: ["19:45"] })
  })

  it("sets the time from the dropdown's columns", async () => {
    const onValueChange = vi.fn()
    await mount(
      `
      <TimeInputRoot default-value="09:30" min="09:00" max="17:00" :hour-cycle="24" @value-change="onValueChange">
        <TimeInputControl><TimeInputTrigger /></TimeInputControl>
        <TimeInputPositioner><TimeInputContent><TimeInputColumns :minute-step="15" /></TimeInputContent></TimeInputPositioner>
      </TimeInputRoot>
    `,
      { onValueChange },
    )
    expect(partsOf("scroll-picker-viewport")).toHaveLength(0)
    await click(partsOf("time-input-trigger")[0]!)
    const [hours, minutes] = partsOf("scroll-picker-viewport")
    expect(minutes!.textContent!.replace(/\s/g, "")).toBe("00153045")
    expect(hours!.querySelectorAll("[data-scroll-picker-item]:not([data-disabled])")).toHaveLength(9)
    await click(minutes!.querySelectorAll<HTMLElement>("[data-scroll-picker-item]")[3]!)
    expect(onValueChange).toHaveBeenLastCalledWith({ value: "09:45" })
  })
})

describe("scroll picker", () => {
  it("keeps the point of the press that focuses it, so a mouse drag starts there", async () => {
    const errors = vi.fn((event: Event) => event.preventDefault())
    window.addEventListener("error", errors)
    await mount(
      `<ScrollPickerRoot :collection='frameworks'><ScrollPickerControl><ScrollPickerViewport /></ScrollPickerControl></ScrollPickerRoot>`,
      { frameworks },
    )
    const viewport = partsOf("scroll-picker-viewport")[0]!
    const pointer = (type: string, clientY: number) =>
      new MouseEvent(type, { clientY, buttons: 1, bubbles: true, cancelable: true })
    viewport.dispatchEvent(Object.assign(pointer("pointerdown", 80), { pointerType: "mouse", pointerId: 1 }))
    await settle()
    expect(document.activeElement).toBe(viewport)
    document.dispatchEvent(Object.assign(pointer("pointermove", 40), { pointerType: "mouse", pointerId: 1 }))
    await settle()
    expect(viewport.scrollTop).toBe(40)
    document.dispatchEvent(Object.assign(pointer("pointerup", 40), { pointerType: "mouse", pointerId: 1 }))
    await settle()
    expect(errors).not.toHaveBeenCalled()
    window.removeEventListener("error", errors)
  })
})

describe("date picker input", () => {
  it("fills the range in either order", async () => {
    const onValueChange = vi.fn()
    const container = await mount(
      `
      <DatePickerRoot selection-mode="range" locale="en-US" @value-change="onValueChange"><DatePickerDateInput /></DatePickerRoot>
    `,
      { onValueChange },
    )
    const segments = segmentsOf(container)
    expect(segments).toHaveLength(6)
    await typeInto(segments[3]!, "01202027")
    await typeInto(segments[0]!, "01052027")
    expect(onValueChange.mock.lastCall![0].value.map(String)).toEqual(["2027-01-05", "2027-01-20"])
  })
})
