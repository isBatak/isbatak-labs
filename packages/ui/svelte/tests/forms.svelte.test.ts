import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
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
import { SearchInput } from "../src/components/search-input"
import { SignaturePad } from "../src/components/signature-pad"
import { Slider } from "../src/components/slider"
import { Switch } from "../src/components/switch"
import { TagsInput } from "../src/components/tags-input"
import { Textarea } from "../src/components/textarea"
import { TimeInput } from "../src/components/time-input"
import SearchControls from "./search-controls.svelte"
import { click, mount as render, reactive, settle, stubResizeObserver, unmountAll } from "./mount.svelte"

beforeAll(() => {
  stubResizeObserver()
  Element.prototype.scrollTo = function (this: Element, options?: ScrollToOptions | number) {
    this.scrollTop = typeof options === "object" ? (options.top ?? 0) : 0
    this.dispatchEvent(new Event("scroll"))
    this.dispatchEvent(new Event("scrollend"))
  }
})
afterEach(unmountAll)

const components: Record<string, unknown> = {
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

async function mount(template: string, scope: Record<string, unknown> = {}) {
  const container = render(template, { ...components, ...scope })
  await settle()
  return container
}

async function type(input: HTMLInputElement | HTMLTextAreaElement, value: string) {
  input.focus()
  input.value = value
  input.dispatchEvent(new Event("input", { bubbles: true }))
  await settle()
}

const date = parseDate("2026-01-02")
const frameworks = createListCollection({ items: ["react", "vue"] })
const controls = `
  <Input name="input" defaultValue="a" />
  <Textarea name="textarea" defaultValue="b" />
  <NativeSelect.Root><NativeSelect.Field name="native"><option value="c">C</option></NativeSelect.Field></NativeSelect.Root>
  <Checkbox.Root name="checkbox" defaultChecked><Checkbox.HiddenInput /></Checkbox.Root>
  <Switch.Root name="switch" defaultChecked><Switch.HiddenInput /></Switch.Root>
  <RadioGroup.Root name="radio" defaultValue="one">
    <RadioGroup.Item value="one"><RadioGroup.ItemHiddenInput /></RadioGroup.Item>
  </RadioGroup.Root>
  <Slider.Root name="slider" defaultValue={[30]}><Slider.Control><Slider.Thumbs /></Slider.Control></Slider.Root>
  <AngleSlider.Root name="angle" defaultValue={90}><AngleSlider.HiddenInput /></AngleSlider.Root>
  <NumberInput.Root name="number" defaultValue={7}><NumberInput.Input /><NumberInput.HiddenInput /></NumberInput.Root>
  <PinInput.Root name="pin" count={2} defaultValue={["1", "2"]}>
    <PinInput.Input index={0} /><PinInput.Input index={1} /><PinInput.HiddenInput />
  </PinInput.Root>
  <PasswordInput.Root name="password"><PasswordInput.Input value="secret" /></PasswordInput.Root>
  <RatingGroup.Root name="rating" defaultValue={3}><RatingGroup.HiddenInput /></RatingGroup.Root>
  <TagsInput.Root name="tags" defaultValue={["x", "y"]}><TagsInput.HiddenInput /></TagsInput.Root>
  <Editable.Root name="editable" defaultValue="text">
    <Editable.Preview /><Editable.Input /><Editable.HiddenInput />
  </Editable.Root>
  <SignaturePad.Root name="signature" defaultPaths={["M0 0"]}><SignaturePad.HiddenInput value="signed" /></SignaturePad.Root>
  <DateInput.Root name="date" defaultValue={[date]}><DateInput.HiddenInput /></DateInput.Root>
  <DatePicker.Root name="picked" defaultValue={[date]}><DatePicker.DateInput /></DatePicker.Root>
  <Autocomplete.Root name="autocomplete" collection={frameworks} defaultValue="rea"><Autocomplete.Input /></Autocomplete.Root>
  <QueryInput.Root name="query" collection={frameworks} defaultValue="is:open"><QueryInput.Input /></QueryInput.Root>
  <ScrollPicker.Root name="scroll" collection={frameworks} defaultValue="vue"><ScrollPicker.HiddenInput /></ScrollPicker.Root>
  <TimeInput.Root name="time" defaultValue="17:45"><TimeInput.HiddenInput /></TimeInput.Root>
`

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
    const container = await mount(`<form><Fieldset.Root disabled>${controls}</Fieldset.Root></form>`, {
      date,
      frameworks,
    })
    expect(entriesOf(container)).toEqual({})
    expect(container.querySelector("[data-switch-root]")?.hasAttribute("data-disabled")).toBe(true)
    expect(container.querySelector("[data-editable-root]")?.hasAttribute("data-disabled")).toBe(true)
  })
})

describe("field", () => {
  it("labels, describes and invalidates the control inside, and follows its props", async () => {
    const state = reactive({ required: true })
    const container = await mount(
      `<Field.Root invalid required={state.required}>
        <Field.Label>Amount<Field.RequiredIndicator /><Field.OptionalText /></Field.Label>
        <NumberInput.Root><NumberInput.Input /></NumberInput.Root>
        <Field.ErrorText>Too high</Field.ErrorText>
      </Field.Root>`,
      { state },
    )
    const input = container.querySelector("input")!
    const label = container.querySelector("label")!
    expect(label.htmlFor).toBe(input.id)
    expect(label.textContent!.trim()).toBe("Amount*")
    expect(input.getAttribute("aria-invalid")).toBe("true")
    expect(input.required).toBe(true)
    expect(input.getAttribute("aria-describedby")).toBe(container.querySelector("[data-field-error-text]")!.id)
    state.required = false
    await settle()
    expect([label.textContent!.trim(), input.required]).toEqual(["Amount(optional)", false])
  })

  it("gives the input, textarea and select their state", async () => {
    for (const control of [
      "<Input />",
      "<Textarea />",
      "<NativeSelect.Root><NativeSelect.Field /></NativeSelect.Root>",
    ]) {
      const container = await mount(`<Field.Root disabled><Field.Label>Name</Field.Label>${control}</Field.Root>`)
      const element = container.querySelector<HTMLInputElement>("input, textarea, select")!
      expect(element.disabled).toBe(true)
      expect(container.querySelector("label")!.htmlFor).toBe(element.id)
    }
  })
})

describe("bind", () => {
  it("binds text controls and a native select both ways", async () => {
    const state = reactive({ text: "one", choice: "b" })
    const container = await mount(
      `<Input bind:value={state.text} /><Textarea bind:value={state.text} />
      <NativeSelect.Root>
        <NativeSelect.Field bind:value={state.choice}><option value="a">A</option><option value="b">B</option></NativeSelect.Field>
      </NativeSelect.Root>`,
      { state },
    )
    const input = container.querySelector("input")!
    const textarea = container.querySelector("textarea")!
    const select = container.querySelector("select")!
    expect([input.value, textarea.value, select.value]).toEqual(["one", "one", "b"])
    await type(input, "two")
    select.value = "a"
    select.dispatchEvent(new Event("input", { bubbles: true }))
    await settle()
    expect([state.text, textarea.value, state.choice]).toEqual(["two", "two", "a"])
  })

  it("binds a checkbox, a switch, a radio group and a checkbox group", async () => {
    const state = reactive({ checked: false, on: true, choice: "a", values: ["x"] })
    const container = await mount(
      `<Checkbox.Root bind:checked={state.checked}><Checkbox.Control /><Checkbox.HiddenInput /></Checkbox.Root>
      <Switch.Root bind:checked={state.on}><Switch.HiddenInput /></Switch.Root>
      <RadioGroup.Root bind:value={state.choice}>
        <RadioGroup.Item value="a"><RadioGroup.ItemHiddenInput /></RadioGroup.Item>
        <RadioGroup.Item value="b"><RadioGroup.ItemHiddenInput /></RadioGroup.Item>
      </RadioGroup.Root>
      <Checkbox.Group bind:value={state.values}>
        <Checkbox.Root value="y"><Checkbox.HiddenInput /></Checkbox.Root>
      </Checkbox.Group>`,
      { state },
    )
    const inputs = [...container.querySelectorAll("input")]
    await click(inputs[0]!)
    await click(inputs[1]!)
    await click(inputs[3]!)
    await click(inputs[4]!)
    expect($state.snapshot(state)).toEqual({ checked: true, on: false, choice: "b", values: ["x", "y"] })
    expect(inputs.map((input) => input.checked)).toEqual([true, false, false, true, true])
    state.checked = false
    state.values = []
    await settle()
    expect([inputs[0]!.checked, inputs[4]!.checked]).toEqual([false, false])
  })

  it("binds the saved text of an editable, and whether it is being edited", async () => {
    const state = reactive({ text: "one", editing: false })
    const container = await mount(
      `<Editable.Root bind:value={state.text} bind:edit={state.editing}>
        <Editable.Preview /><Editable.Input /><Editable.EditTrigger /><Editable.SubmitTrigger />
      </Editable.Root>`,
      { state },
    )
    await click(container.querySelector("[data-editable-edit-trigger]")!)
    expect(state.editing).toBe(true)
    await type(container.querySelector("input")!, "two")
    expect(state.text).toBe("one")
    await click(container.querySelector("[data-editable-submit-trigger]")!)
    expect($state.snapshot(state)).toEqual({ text: "two", editing: false })
    expect(container.querySelector("[data-editable-preview]")!.textContent).toBe("two")
  })

  it("binds accepted files", async () => {
    const state = reactive({ files: [new File(["a"], "a.txt")] })
    const container = await mount(
      `<FileUpload.Root bind:acceptedFiles={state.files}><FileUpload.List clearable showSize /></FileUpload.Root>`,
      { state },
    )
    expect(container.querySelector("[data-file-upload-item-name]")!.textContent).toBe("a.txt")
    await click(container.querySelector("button")!)
    expect(state.files).toEqual([])
  })

  it("binds a number, and passes null once it is cleared", async () => {
    const state = reactive<{ amount: number | null }>({ amount: 3 })
    const container = await mount(
      `<NumberInput.Root bind:value={state.amount}>
        <NumberInput.Input /><NumberInput.IncrementTrigger />
      </NumberInput.Root>`,
      { state },
    )
    const input = container.querySelector("input")!
    await type(input, "12")
    expect(state.amount).toBe(12)
    await type(input, "")
    expect(state.amount).toBe(null)
    state.amount = 5
    await settle()
    expect(input.value).toBe("5")
  })
})

describe("editable", () => {
  it("shows markup as text", async () => {
    const container = await mount(`<Editable.Root defaultValue="<b>x</b>"><Editable.Preview /></Editable.Root>`)
    expect(container.querySelector("b")).toBeNull()
    expect(container.querySelector("[data-editable-preview]")!.textContent).toBe("<b>x</b>")
  })
})

describe("tags input", () => {
  it("edits a tag on double click", async () => {
    const state = reactive({ tags: ["react", "vue"] })
    const container = await mount(
      `<TagsInput.Root bind:value={state.tags} editable>
        {#each state.tags as tag, index (index)}
          <TagsInput.Item {index} value={tag}>
            <TagsInput.ItemPreview><TagsInput.ItemText>{tag}</TagsInput.ItemText></TagsInput.ItemPreview>
            <TagsInput.ItemInput />
          </TagsInput.Item>
        {/each}
        <TagsInput.Input />
      </TagsInput.Root>`,
      { state },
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
    expect($state.snapshot(state.tags)).toEqual(["solid", "vue"])
  })
})

describe("password input", () => {
  it("keeps the typed text when it is shown", async () => {
    const container = await mount(
      `<PasswordInput.Root><PasswordInput.Input value="old" /><PasswordInput.VisibilityTrigger /></PasswordInput.Root>`,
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
      `<Checkbox.Group maxSelectedValues={1} {onValueChange}>
        <Checkbox.Root value="one" {onCheckedChange}><Checkbox.HiddenInput /></Checkbox.Root>
        <Checkbox.Root value="two"><Checkbox.HiddenInput /></Checkbox.Root>
      </Checkbox.Group>`,
      { onCheckedChange, onValueChange },
    )
    const [one, two] = container.querySelectorAll("input")
    await click(one!)
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["one"])
    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect([one!.checked, one!.disabled, two!.disabled]).toEqual([true, false, true])
  })
})

describe("signature pad", () => {
  it("draws its paths as svg elements", async () => {
    const container = await mount(
      `<SignaturePad.Root defaultPaths={["M0 0", "M1 1"]}><SignaturePad.Segment /></SignaturePad.Root>`,
    )
    const shapes = [...container.querySelectorAll("svg > *")]
    expect(shapes.map((shape) => shape.localName)).toEqual(["title", "path", "path"])
    expect(new Set(shapes.map((shape) => shape.namespaceURI))).toEqual(new Set(["http://www.w3.org/2000/svg"]))
  })
})

describe("date input", () => {
  it("renders the segments of its date", async () => {
    const container = await mount(
      `<DateInput.Root defaultValue={[date]}>
        <DateInput.Control><DateInput.SegmentGroup><DateInput.Segments /></DateInput.SegmentGroup></DateInput.Control>
      </DateInput.Root>`,
      { date },
    )
    expect(container.querySelector("[data-date-input-segment-group]")!.textContent!.replace(/\s/g, "")).toBe("1/2/2026")
  })
})

describe("search input", () => {
  it("binds the value, submits it and clears it", async () => {
    const state = reactive({ value: "tabs" })
    const container = await mount(
      `<form>
        <SearchInput.Root name="query" bind:value={state.value}>
          <SearchInput.Input placeholder="Search" /><SearchInput.ClearTrigger>Clear</SearchInput.ClearTrigger>
        </SearchInput.Root>
      </form>`,
      { state },
    )
    const input = container.querySelector("input")!
    const submitted = () => new FormData(container.querySelector("form")!).get("query")
    expect([input.placeholder, submitted()]).toEqual(["Search", "tabs"])
    await type(input, "toast")
    expect(state.value).toBe("toast")
    await click(container.querySelector("button")!)
    expect([state.value, submitted()]).toEqual(["", ""])
  })

  it("is driven from outside through RootProvider", async () => {
    const container = await mount(`<SearchControls />`, { SearchControls })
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
      <form><TimeInput.Root name="time" locale="en-US" {onValueChange}>
        <TimeInput.Control><TimeInput.SegmentGroup><TimeInput.Segments /></TimeInput.SegmentGroup></TimeInput.Control>
        <TimeInput.HiddenInput />
      </TimeInput.Root></form>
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
      <TimeInput.Root defaultValue="09:30" min="09:00" max="17:00" hourCycle={24} {onValueChange}>
        <TimeInput.Control><TimeInput.Trigger /></TimeInput.Control>
        <TimeInput.Positioner><TimeInput.Content><TimeInput.Columns minuteStep={15} /></TimeInput.Content></TimeInput.Positioner>
      </TimeInput.Root>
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
      `<ScrollPicker.Root collection={frameworks}><ScrollPicker.Control><ScrollPicker.Viewport /></ScrollPicker.Control></ScrollPicker.Root>`,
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
      <DatePicker.Root selectionMode="range" locale="en-US" {onValueChange}><DatePicker.DateInput /></DatePicker.Root>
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
