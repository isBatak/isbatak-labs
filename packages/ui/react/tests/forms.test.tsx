import { act, type ReactNode, StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { beforeAll, describe, expect, it, vi } from "vitest"
import { AngleSlider } from "../src/components/angle-slider"
import { Autocomplete } from "../src/components/autocomplete"
import { Checkbox } from "../src/components/checkbox"
import { ColorPicker, parseColor } from "../src/components/color-picker"
import { Combobox, createListCollection } from "../src/components/combobox"
import { DatePicker, parseDate } from "../src/components/date-picker"
import { Editable } from "../src/components/editable"
import { Field } from "../src/components/field"
import { Fieldset } from "../src/components/fieldset"
import { Input } from "../src/components/input"
import { NumberInput } from "../src/components/number-input"
import { PasswordInput } from "../src/components/password-input"
import { PinInput } from "../src/components/pin-input"
import { QueryInput } from "../src/components/query-input"
import { RadioGroup } from "../src/components/radio-group"
import { RatingGroup } from "../src/components/rating-group"
import { ScrollPicker } from "../src/components/scroll-picker"
import { Select } from "../src/components/select"
import { Slider } from "../src/components/slider"
import { Switch } from "../src/components/switch"
import { TagsInput } from "../src/components/tags-input"
import { Textarea } from "../src/components/textarea"
import { TimeInput } from "../src/components/time-input"

beforeAll(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Element.prototype.scrollTo = function (this: Element, options?: ScrollToOptions | number) {
    this.scrollTop = typeof options === "object" ? (options.top ?? 0) : 0
    this.dispatchEvent(new Event("scroll"))
    this.dispatchEvent(new Event("scrollend"))
  }
})

const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 40))))

async function mount(node: ReactNode) {
  const container = document.createElement("div")
  document.body.append(container)
  act(() => createRoot(container).render(<StrictMode>{node}</StrictMode>))
  await settle()
  return container
}

const frameworks = createListCollection({ items: ["react", "vue"] })

const controls = (
  <>
    <Input name="input" defaultValue="a" />
    <Textarea name="textarea" defaultValue="b" />
    <Checkbox.Root name="checkbox" defaultChecked>
      <Checkbox.HiddenInput />
    </Checkbox.Root>
    <Switch.Root name="switch" defaultChecked>
      <Switch.HiddenInput />
    </Switch.Root>
    <RadioGroup.Root name="radio" defaultValue="one">
      <RadioGroup.Item value="one">
        <RadioGroup.ItemHiddenInput />
      </RadioGroup.Item>
    </RadioGroup.Root>
    <Slider.Root name="slider" defaultValue={[30]}>
      <Slider.Control>
        <Slider.Thumbs />
      </Slider.Control>
    </Slider.Root>
    <AngleSlider.Root name="angle" defaultValue={90}>
      <AngleSlider.HiddenInput />
    </AngleSlider.Root>
    <NumberInput.Root name="number" defaultValue={7}>
      <NumberInput.Input />
      <NumberInput.HiddenInput />
    </NumberInput.Root>
    <PinInput.Root name="pin" count={2} defaultValue={["1", "2"]}>
      <PinInput.Input index={0} />
      <PinInput.Input index={1} />
      <PinInput.HiddenInput />
    </PinInput.Root>
    <PasswordInput.Root name="password">
      <PasswordInput.Input defaultValue="secret" />
    </PasswordInput.Root>
    <RatingGroup.Root name="rating" defaultValue={3}>
      <RatingGroup.HiddenInput />
    </RatingGroup.Root>
    <TagsInput.Root name="tags" defaultValue={["x", "y"]}>
      <TagsInput.HiddenInput />
    </TagsInput.Root>
    <Editable.Root name="editable" defaultValue="text">
      <Editable.Preview />
      <Editable.Input />
      <Editable.HiddenInput />
    </Editable.Root>
    <Select.Root name="select" collection={frameworks} defaultValue={["vue"]}>
      <Select.HiddenSelect />
    </Select.Root>
    <Combobox.Root name="combobox" collection={frameworks} defaultValue={["react"]}>
      <Combobox.HiddenInput />
    </Combobox.Root>
    <DatePicker.Root name="date" defaultValue={[parseDate("2026-01-02")]}>
      <DatePicker.Input />
    </DatePicker.Root>
    <DatePicker.Root name="picked" defaultValue={[parseDate("2026-01-02")]}>
      <DatePicker.DateInput />
    </DatePicker.Root>
    <Autocomplete.Root name="autocomplete" collection={frameworks} defaultValue="rea">
      <Autocomplete.Input />
    </Autocomplete.Root>
    <QueryInput.Root name="query" collection={frameworks} defaultValue="is:open">
      <QueryInput.Input />
    </QueryInput.Root>
    <ScrollPicker.Root name="scroll" collection={frameworks} defaultValue="vue">
      <ScrollPicker.HiddenInput />
    </ScrollPicker.Root>
    <TimeInput.Root name="time" defaultValue="17:45">
      <TimeInput.HiddenInput />
    </TimeInput.Root>
    <ColorPicker.Root name="color" defaultValue={parseColor("#ff0000")}>
      <ColorPicker.HiddenInput />
    </ColorPicker.Root>
  </>
)

const entriesOf = (container: HTMLElement) => {
  const data = new FormData(container.querySelector("form")!)
  return Object.fromEntries([...new Set(data.keys())].map((key) => [key, data.getAll(key)]))
}

describe("forms", () => {
  it("submits every control under its name", async () => {
    const container = await mount(<form>{controls}</form>)
    expect(entriesOf(container)).toEqual({
      input: ["a"],
      textarea: ["b"],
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
      select: ["vue"],
      combobox: ["react"],
      date: ["01/02/2026"],
      picked: ["1/2/2026"],
      autocomplete: ["rea"],
      query: ["is:open"],
      scroll: ["vue"],
      time: ["17:45"],
      color: ["rgba(255, 0, 0, 1)"],
    })
  })

  it("submits nothing from a disabled fieldset", async () => {
    const container = await mount(
      <form>
        <Fieldset.Root disabled>{controls}</Fieldset.Root>
      </form>,
    )
    expect(entriesOf(container)).toEqual({})
    expect(container.querySelector("[data-switch-root]")?.hasAttribute("data-disabled")).toBe(true)
    expect(container.querySelector("[data-editable-root]")?.hasAttribute("data-disabled")).toBe(true)
  })
})

describe("field", () => {
  it("labels, describes and invalidates the control inside", async () => {
    const container = await mount(
      <Field.Root invalid required>
        <Field.Label>Amount</Field.Label>
        <NumberInput.Root>
          <NumberInput.Input />
        </NumberInput.Root>
        <Field.ErrorText>Too high</Field.ErrorText>
      </Field.Root>,
    )
    const input = container.querySelector("input")!
    expect(container.querySelector("label")!.htmlFor).toBe(input.id)
    expect(input.getAttribute("aria-invalid")).toBe("true")
    expect(input.required).toBe(true)
    expect(input.getAttribute("aria-describedby")).toBe(container.querySelector("[data-field-error-text]")!.id)
  })
})

describe("checkbox group", () => {
  it("runs the checkbox's own handler and disables the rest at the limit", async () => {
    const onCheckedChange = vi.fn()
    const onValueChange = vi.fn()
    const container = await mount(
      <Checkbox.Group maxSelectedValues={1} onValueChange={onValueChange}>
        <Checkbox.Root value="one" onCheckedChange={onCheckedChange}>
          <Checkbox.HiddenInput />
        </Checkbox.Root>
        <Checkbox.Root value="two">
          <Checkbox.HiddenInput />
        </Checkbox.Root>
      </Checkbox.Group>,
    )
    const [one, two] = container.querySelectorAll("input")
    act(() => one!.click())
    await settle()
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["one"])
    expect(onCheckedChange).toHaveBeenCalledTimes(1)
    expect([one!.checked, one!.disabled, two!.disabled]).toEqual([true, false, true])
  })
})

async function typeInto(segment: HTMLElement, text: string) {
  act(() => segment.focus())
  for (const data of text) {
    const event = Object.assign(
      new KeyboardEvent("keypress", { which: data.charCodeAt(0), bubbles: true, cancelable: true }),
      { data },
    )
    act(() => void document.activeElement!.dispatchEvent(event))
    await settle()
  }
}

const segmentsOf = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>("[role=spinbutton]")]

const partsOf = (part: string) => [...document.querySelectorAll<HTMLElement>(`[data-${part}]`)]

describe("time input", () => {
  it("reports the typed time and submits it", async () => {
    const onValueChange = vi.fn()
    const container = await mount(
      <form>
        <TimeInput.Root name="time" locale="en-US" onValueChange={onValueChange}>
          <TimeInput.Control>
            <TimeInput.SegmentGroup>
              <TimeInput.Segments />
            </TimeInput.SegmentGroup>
          </TimeInput.Control>
          <TimeInput.HiddenInput />
        </TimeInput.Root>
      </form>,
    )
    expect(entriesOf(container)).toEqual({ time: [""] })
    await typeInto(segmentsOf(container)[0]!, "0745p")
    expect(onValueChange).toHaveBeenLastCalledWith({ value: "19:45" })
    expect(entriesOf(container)).toEqual({ time: ["19:45"] })
  })

  it("sets the time from the dropdown's columns", async () => {
    const onValueChange = vi.fn()
    await mount(
      <TimeInput.Root defaultValue="09:30" min="09:00" max="17:00" hourCycle={24} onValueChange={onValueChange}>
        <TimeInput.Control>
          <TimeInput.Trigger />
        </TimeInput.Control>
        <TimeInput.Positioner>
          <TimeInput.Content>
            <TimeInput.Columns minuteStep={15} />
          </TimeInput.Content>
        </TimeInput.Positioner>
      </TimeInput.Root>,
    )
    expect(partsOf("scroll-picker-viewport")).toHaveLength(0)
    act(() => partsOf("time-input-trigger")[0]!.click())
    await settle()
    const [hours, minutes] = partsOf("scroll-picker-viewport")
    expect(minutes!.textContent).toBe("00153045")
    expect(hours!.querySelectorAll("[data-scroll-picker-item]:not([data-disabled])")).toHaveLength(9)
    act(() => minutes!.querySelectorAll<HTMLElement>("[data-scroll-picker-item]")[3]!.click())
    await settle()
    expect(onValueChange).toHaveBeenLastCalledWith({ value: "09:45" })
  })
})

describe("date picker input", () => {
  it("fills the range in either order", async () => {
    const onValueChange = vi.fn()
    const container = await mount(
      <DatePicker.Root selectionMode="range" locale="en-US" onValueChange={onValueChange}>
        <DatePicker.DateInput />
      </DatePicker.Root>,
    )
    const segments = segmentsOf(container)
    expect(segments).toHaveLength(6)
    await typeInto(segments[3]!, "01202027")
    await typeInto(segments[0]!, "01052027")
    expect(onValueChange.mock.lastCall![0].value.map(String)).toEqual(["2027-01-05", "2027-01-20"])
  })
})
