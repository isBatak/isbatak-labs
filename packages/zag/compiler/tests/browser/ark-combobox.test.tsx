import { page, userEvent } from "vitest/browser"

import ArkControlledCombobox from "./fixtures/ark-combobox-controlled.tsx"
import CompiledArkControlledCombobox from "./fixtures/ark-combobox-controlled.tsx?zag=compiled"
import ArkCombobox from "./fixtures/ark-combobox.tsx"
import CompiledArkCombobox from "./fixtures/ark-combobox.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const combobox = { runtime: ArkCombobox, compiled: CompiledArkCombobox as typeof ArkCombobox }
const controlledCombobox = {
  runtime: ArkControlledCombobox,
  compiled: CompiledArkControlledCombobox as typeof ArkControlledCombobox,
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

const testIdText = (dom: string, testId: string) => {
  const text = new RegExp(`data-testid="${testId}">\\n\\s*("(?:[^"\\\\]|\\\\.)*")`).exec(dom)?.[1]
  return text === undefined ? undefined : (JSON.parse(text) as string)
}

describe("ark combobox", () => {
  test("the compiled variant runs Ark's useCombobox and usePresence through the compiler", () => {
    expect([...(globalThis.__zagCompiledModules ?? [])].sort()).toEqual([
      "dist/components/combobox/use-combobox.js",
      "dist/components/presence/use-presence.js",
    ])
  })

  test("typing opens it, filters the list, and Enter on the highlighted item selects it", async () => {
    const snapshots = await expectParity(combobox, {}, [focusInput, type("go"), press("ArrowDown"), press("Enter")])
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "api-value")).toBe('["goya"]')
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "api-input")).toBe('"Goya"')
  })

  test("the trigger opens it and clicking an item selects it and closes", async () => {
    await expectParity(combobox, {}, [clickTrigger, clickItem("Bruegel")])
  })

  test("hovering items highlights them", async () => {
    await expectParity(combobox, {}, [clickTrigger, hoverItem("Bruegel"), hoverItem("Goya"), hoverItem("Caravaggio")])
  })

  test("keyboard: arrows, Home, End and Escape", async () => {
    await expectParity(combobox, {}, [
      focusInput,
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowUp"),
      press("Home"),
      press("End"),
      press("Escape"),
    ])
  })

  test("no match shows the empty state", async () => {
    await expectParity(combobox, {}, [focusInput, type("x"), press("Backspace")])
  })

  test("Escape with a custom value reverts the input", async () => {
    await expectParity(combobox, { defaultValue: ["goya"] }, [
      focusInput,
      press("End"),
      type("zz"),
      press("Escape"),
      press("Escape"),
    ])
  })

  test("a click outside closes it", async () => {
    await expectParity(combobox, {}, [focusInput, type("bo"), forceClick("Outside")])
  })

  test("openOnClick and inputBehavior autohighlight", async () => {
    await expectParity(combobox, { openOnClick: true }, [clickInput, press("ArrowDown"), press("Enter")])
    await expectParity(combobox, { inputBehavior: "autohighlight" }, [focusInput, type("v"), press("Enter")])
  })

  test("inputBehavior autocomplete", async () => {
    await expectParity(combobox, { inputBehavior: "autocomplete" }, [
      focusInput,
      type("b"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("Escape"),
    ])
  })

  test("multiple", async () => {
    await expectParity(combobox, { multiple: true }, [
      clickTrigger,
      clickItem("Goya"),
      clickItem("Bosch"),
      press("Escape"),
    ])
  })

  test("the clear trigger and api methods", async () => {
    await expectParity(combobox, {}, [
      click("Set Goya"),
      click("Clear value"),
      click("Select Bruegel"),
      click("Set input"),
      click("Set open"),
    ])
  })

  test("defaultOpen renders it open", async () => {
    await expectParity(combobox, { defaultOpen: true }, [press("Escape")])
  })

  test("lazyMount and unmountOnExit", async () => {
    await expectParity(combobox, { lazyMount: true, unmountOnExit: true }, [
      clickTrigger,
      clickItem("Goya"),
      clickTrigger,
    ])
  })

  test("a portalled content works the same", async () => {
    await expectParity(combobox, { portalled: true }, [focusInput, type("v"), press("ArrowDown"), press("Enter")])
  })

  test("rtl from the locale provider", async () => {
    await expectParity(combobox, { locale: "ar-EG" }, [clickTrigger, press("ArrowDown")])
  })
})

describe("ark controlled combobox", () => {
  test("follows the parent when it accepts changes", async () => {
    await expectParity(
      controlledCombobox,
      { initialValue: [], initialInputValue: "", initialOpen: false, follow: true },
      [focusInput, type("go"), press("ArrowDown"), press("Enter"), click("Parent Vermeer"), click("Parent toggle")],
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
