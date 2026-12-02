import { page, userEvent } from "vitest/browser"

import ControlledCombobox from "./fixtures/combobox-controlled.tsx"
import CompiledControlledCombobox from "./fixtures/combobox-controlled.tsx?zag=compiled"
import Combobox from "./fixtures/combobox.tsx"
import CompiledCombobox from "./fixtures/combobox.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const combobox = { runtime: Combobox, compiled: CompiledCombobox as typeof Combobox }
const controlledCombobox = {
  runtime: ControlledCombobox,
  compiled: CompiledControlledCombobox as typeof ControlledCombobox,
}

const waitForFrames = async () => {
  for (let frame = 0; frame < 15; frame++) await new Promise((resolve) => requestAnimationFrame(resolve))
}

const settle = (step: Step): Step => ({
  name: step.name,
  run: async () => {
    await step.run()
    await waitForFrames()
  },
})

const click = (name: string): Step =>
  settle({ name: `click ${name}`, run: () => userEvent.click(page.getByRole("button", { name, exact: true })) })

const clickInput = settle({ name: "click input", run: () => userEvent.click(page.getByRole("combobox")) })

const focusInput = settle({ name: "focus input", run: () => page.getByRole("combobox").element().focus() })

const clickTrigger = settle({
  name: "click trigger",
  run: () => userEvent.click(page.getByRole("button", { name: "Toggle suggestions" })),
})

const clickItem = (name: string): Step =>
  settle({
    name: `click item ${name}`,
    run: async () => {
      await waitForFrames()
      await userEvent.click(page.getByRole("option", { name: new RegExp(`^${name}`) }))
    },
  })

const hoverItem = (name: string): Step =>
  settle({
    name: `hover item ${name}`,
    run: async () => {
      await waitForFrames()
      await userEvent.hover(page.getByRole("option", { name: new RegExp(`^${name}`) }))
    },
  })

const forceClick = (name: string): Step =>
  settle({
    name: `force click ${name}`,
    run: () => userEvent.click(page.getByText(name, { exact: true }), { force: true }),
  })

const press = (key: string): Step => settle({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const type = (text: string): Step => settle({ name: `type ${text}`, run: () => userEvent.keyboard(text) })

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) => {
  const text = new RegExp(`data-testid="${testId}">\\n\\s*("(?:[^"\\\\]|\\\\.)*")`).exec(dom)?.[1]
  return text === undefined ? undefined : (JSON.parse(text) as string)
}

describe("combobox", () => {
  test("typing opens it, filters the list, and Enter on the highlighted item selects it", async () => {
    const snapshots = await expectParity(combobox, {}, [focusInput, type("go"), press("ArrowDown"), press("Enter")])
    expect(calls(snapshots)[2]?.[1]).toContain('onOpenChange {"open":true,"reason":"input-change","value":[]}')
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "api-value")).toBe('["goya"]')
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "api-input")).toBe('"Goya"')
  })

  test("the trigger opens it and clicking an item selects it and closes", async () => {
    const snapshots = await expectParity(combobox, {}, [clickTrigger, clickItem("Bruegel")])
    expect(testIdText(snapshots[2]?.dom ?? "", "api-value")).toBe('["bruegel"]')
    expect(testIdText(snapshots[2]?.dom ?? "", "api-open")).toBe("false")
  })

  test("hovering items highlights them and leaving clears the highlight", async () => {
    await expectParity(combobox, {}, [
      clickTrigger,
      hoverItem("Bruegel"),
      hoverItem("Goya"),
      hoverItem("Caravaggio"),
      forceClick("Painter"),
    ])
  })

  test("keyboard: arrows skip disabled items, Home and End move the highlight, Escape closes", async () => {
    await expectParity(combobox, {}, [
      focusInput,
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowUp"),
      press("Home"),
      press("End"),
      press("Escape"),
    ])
  })

  test("ArrowUp opens on the last item", async () => {
    await expectParity(combobox, {}, [focusInput, press("ArrowUp"), press("ArrowUp"), press("Enter")])
  })

  test("loopFocus false stops at the ends", async () => {
    await expectParity(combobox, { loopFocus: false }, [
      focusInput,
      press("ArrowUp"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowUp"),
    ])
  })

  test("typing a value with no match shows the empty list, Backspace widens it again", async () => {
    await expectParity(combobox, {}, [focusInput, type("x"), press("Backspace"), type("b"), press("ArrowDown")])
  })

  test("Escape with a custom value reverts the input", async () => {
    const snapshots = await expectParity(combobox, { defaultValue: ["goya"] }, [
      focusInput,
      press("End"),
      type("zz"),
      press("Escape"),
      press("Escape"),
    ])
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "api-input")).toBe('"Goya"')
  })

  test("allowCustomValue keeps a typed value on blur", async () => {
    await expectParity(combobox, { allowCustomValue: true }, [focusInput, type("Rembrandt"), forceClick("Outside")])
  })

  test("a click outside closes it and reverts a custom value", async () => {
    await expectParity(combobox, {}, [focusInput, type("bo"), forceClick("Outside")])
  })

  test("Tab out closes it", async () => {
    await expectParity(combobox, {}, [focusInput, type("b"), press("Tab")])
  })

  test("clicking the trigger again closes it", async () => {
    await expectParity(combobox, {}, [clickTrigger, clickTrigger])
  })

  test("openOnClick opens on an input click", async () => {
    await expectParity(combobox, { openOnClick: true }, [clickInput, press("ArrowDown"), press("Enter")])
  })

  test("openOnChange false does not open on typing", async () => {
    await expectParity(combobox, { openOnChange: false }, [focusInput, type("go"), press("ArrowDown")])
  })

  test("inputBehavior autohighlight highlights the first match while typing", async () => {
    const snapshots = await expectParity(combobox, { inputBehavior: "autohighlight" }, [
      focusInput,
      type("v"),
      press("Enter"),
    ])
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "api-value")).toBe('["vermeer"]')
  })

  test("inputBehavior autocomplete fills the input from the highlighted item", async () => {
    await expectParity(combobox, { inputBehavior: "autocomplete" }, [
      focusInput,
      type("b"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowUp"),
      press("Escape"),
    ])
  })

  test("multiple keeps it open, toggles items and clears the input", async () => {
    const snapshots = await expectParity(combobox, { multiple: true }, [
      clickTrigger,
      clickItem("Goya"),
      clickItem("Bosch"),
      clickItem("Goya"),
      press("Escape"),
    ])
    expect(testIdText(snapshots[3]?.dom ?? "", "api-value")).toBe('["goya","bosch"]')
  })

  test("selectionBehavior preserve and clear", async () => {
    await expectParity(combobox, { selectionBehavior: "preserve" }, [
      focusInput,
      type("go"),
      press("ArrowDown"),
      press("Enter"),
    ])
    await expectParity(combobox, { selectionBehavior: "clear" }, [
      focusInput,
      type("go"),
      press("ArrowDown"),
      press("Enter"),
    ])
  })

  test("closeOnSelect false keeps it open", async () => {
    await expectParity(combobox, { closeOnSelect: false, filter: false }, [
      clickTrigger,
      clickItem("Goya"),
      clickItem("Bruegel"),
    ])
  })

  test("the clear trigger and api methods", async () => {
    await expectParity(combobox, {}, [
      click("Set Goya"),
      click("Clear value"),
      click("Select Bruegel"),
      click("Highlight Vermeer"),
      click("Clear all"),
      click("Set input"),
      click("Set open"),
    ])
  })

  test("defaultValue fills the input and highlights the selected item when opened", async () => {
    await expectParity(combobox, { defaultValue: ["vermeer"] }, [clickTrigger, press("ArrowDown"), press("Enter")])
  })

  test("defaultOpen and defaultInputValue", async () => {
    await expectParity(combobox, { defaultOpen: true, defaultInputValue: "Br", filter: false }, [press("Escape")])
  })

  test("disabled and readOnly ignore input", async () => {
    await expectParity(combobox, { disabled: true }, [
      settle({
        name: "force click trigger",
        run: () => userEvent.click(page.getByRole("button", { name: "Toggle suggestions" }), { force: true }),
      }),
    ])
    await expectParity(combobox, { readOnly: true }, [focusInput, type("go"), press("ArrowDown")])
  })

  test("placement top positions the content", async () => {
    await expectParity(combobox, { positioning: { placement: "top" } }, [clickTrigger])
  })

  test("a portalled content works the same", async () => {
    await expectParity(combobox, { portalled: true }, [focusInput, type("v"), press("ArrowDown"), press("Enter")])
  })

  test("autoFocus focuses the input on mount", async () => {
    await expectParity(combobox, { autoFocus: true }, [type("g")])
  })
})

describe("controlled combobox", () => {
  test("follows the parent when it accepts changes", async () => {
    await expectParity(
      controlledCombobox,
      { initialValue: [], initialInputValue: "", initialOpen: false, follow: true },
      [
        focusInput,
        type("go"),
        press("ArrowDown"),
        press("Enter"),
        click("Parent Vermeer"),
        click("Parent toggle"),
        click("Parent toggle"),
      ],
    )
  })

  test("ignores user changes when the parent does not follow", async () => {
    await expectParity(
      controlledCombobox,
      { initialValue: ["bosch"], initialInputValue: "Bosch", initialOpen: false, follow: false },
      [clickTrigger, click("Parent toggle"), clickItem("Goya"), click("Parent input"), click("Parent toggle")],
    )
  })
})
