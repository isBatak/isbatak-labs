import { act, type ReactNode, StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { beforeAll, describe, expect, it, vi } from "vitest"
import { AngleSlider } from "../src/components/angle-slider"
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
import { RadioGroup } from "../src/components/radio-group"
import { RatingGroup } from "../src/components/rating-group"
import { Select } from "../src/components/select"
import { Slider } from "../src/components/slider"
import { Switch } from "../src/components/switch"
import { TagsInput } from "../src/components/tags-input"
import { Textarea } from "../src/components/textarea"

beforeAll(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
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
