import { page, userEvent } from "vitest/browser"

import ControlledSelect from "./fixtures/select-controlled.tsx"
import CompiledControlledSelect from "./fixtures/select-controlled.tsx?zag=compiled"
import Select from "./fixtures/select.tsx"
import CompiledSelect from "./fixtures/select.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const select = { runtime: Select, compiled: CompiledSelect as typeof Select }
const controlledSelect = {
  runtime: ControlledSelect,
  compiled: CompiledControlledSelect as typeof ControlledSelect,
}

const clickTrigger: Step = { name: "click trigger", run: () => userEvent.click(page.getByRole("combobox")) }

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

const waitForScrollRetries = async () => {
  for (let frame = 0; frame < 15; frame++) await new Promise((resolve) => requestAnimationFrame(resolve))
}

const clickItem = (name: string): Step => ({
  name: `click item ${name}`,
  run: async () => {
    await waitForScrollRetries()
    await userEvent.click(page.getByRole("option", { name: new RegExp(`^${name}`) }))
  },
})

const hoverItem = (name: string): Step => ({
  name: `hover item ${name}`,
  run: async () => {
    await waitForScrollRetries()
    await userEvent.hover(page.getByRole("option", { name: new RegExp(`^${name}`) }))
  },
})

const forceClick = (name: string): Step => ({
  name: `force click ${name}`,
  run: () => userEvent.click(page.getByText(name, { exact: true }), { force: true }),
})

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const type = (text: string): Step => ({ name: `type ${text}`, run: () => userEvent.keyboard(text) })

const focusTrigger: Step = { name: "focus trigger", run: () => page.getByRole("combobox").element().focus() }

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) => {
  const text = new RegExp(`data-testid="${testId}">\\n\\s*("(?:[^"\\\\]|\\\\.)*")`).exec(dom)?.[1]
  return text === undefined ? undefined : (JSON.parse(text) as string)
}

describe("select", () => {
  test("clicking the trigger opens it and clicking an item selects it, closes and returns focus", async () => {
    const snapshots = await expectParity(select, {}, [clickTrigger, clickItem("Goya")])
    expect(calls(snapshots)[1]?.[1]).toContain('onOpenChange {"open":true,"value":[]}')
    expect(calls(snapshots)[2]?.[1]).toContain('onSelect {"value":"goya"}')
    expect(testIdText(snapshots[2]?.dom ?? "", "api-value")).toBe('["goya"]')
    expect(snapshots[2]?.dom).toContain('.selected="goya"')
    expect(snapshots[2]?.focus).toContain("button#select:trigger")
  })

  test("hovering items highlights them", async () => {
    await expectParity(select, {}, [clickTrigger, hoverItem("Bruegel"), hoverItem("Goya"), hoverItem("Caravaggio")])
  })

  test("keyboard: ArrowDown opens on the first item, arrows skip disabled items, Enter selects", async () => {
    const snapshots = await expectParity(select, {}, [
      focusTrigger,
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowUp"),
      press("Enter"),
    ])
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "api-value")).toBe('["bruegel"]')
  })

  test("keyboard: ArrowUp opens on the last item, Home and End move the highlight", async () => {
    await expectParity(select, {}, [focusTrigger, press("ArrowUp"), press("Home"), press("End"), press("Escape")])
  })

  test("Enter and Space on the trigger open it", async () => {
    await expectParity(select, {}, [focusTrigger, press("Enter"), press("Escape"), press(" "), press("Escape")])
  })

  test("loopFocus wraps the highlight", async () => {
    await expectParity(select, { loopFocus: true }, [
      focusTrigger,
      press("ArrowUp"),
      press("ArrowDown"),
      press("ArrowUp"),
      press("Escape"),
    ])
  })

  test("typeahead in the content highlights matching items, repeated keys cycle", async () => {
    const snapshots = await expectParity(select, {}, [focusTrigger, press("Enter"), type("g"), type("b"), type("b")])
    expect(testIdText(snapshots[3]?.dom ?? "", "api-highlighted")).toBe("goya")
  })

  test("typeahead on the closed trigger selects matching items", async () => {
    const snapshots = await expectParity(select, {}, [focusTrigger, type("v"), type("b")])
    expect(testIdText(snapshots[2]?.dom ?? "", "api-value")).toBe('["vermeer"]')
  })

  test("arrows, Home and End on the closed trigger change the value", async () => {
    await expectParity(select, {}, [
      focusTrigger,
      press("ArrowRight"),
      press("ArrowRight"),
      press("ArrowLeft"),
      press("End"),
      press("Home"),
    ])
  })

  test("Escape closes and keeps focus on the trigger", async () => {
    const snapshots = await expectParity(select, {}, [clickTrigger, press("Escape")])
    expect(calls(snapshots)[2]?.[1]).toContain('onOpenChange {"open":false,"value":[]}')
  })

  test("a click outside closes it", async () => {
    await expectParity(select, {}, [clickTrigger, forceClick("Outside")])
  })

  test("clicking the trigger again closes it", async () => {
    await expectParity(select, {}, [clickTrigger, clickTrigger])
  })

  test("multiple keeps it open and toggles items", async () => {
    const snapshots = await expectParity(select, { multiple: true }, [
      clickTrigger,
      clickItem("Goya"),
      clickItem("Bosch"),
      clickItem("Goya"),
      press("Escape"),
    ])
    expect(testIdText(snapshots[3]?.dom ?? "", "api-value")).toBe('["goya","bosch"]')
    expect(snapshots[3]?.dom).toContain('.selected="bosch,goya"')
  })

  test("deselectable clears the value when the selected item is chosen again", async () => {
    await expectParity(select, { deselectable: true }, [
      clickTrigger,
      clickItem("Goya"),
      clickTrigger,
      clickItem("Goya"),
    ])
  })

  test("closeOnSelect false keeps it open", async () => {
    await expectParity(select, { closeOnSelect: false }, [clickTrigger, clickItem("Goya"), clickItem("Bruegel")])
  })

  test("the clear trigger and api methods change the value", async () => {
    await expectParity(select, {}, [
      click("Set Goya"),
      click("Clear value"),
      click("Set Goya"),
      click("Clear all"),
      click("Set open"),
    ])
  })

  test("a form reset restores the initial value", async () => {
    const snapshots = await expectParity(select, { defaultValue: ["bruegel"] }, [
      clickTrigger,
      clickItem("Goya"),
      click("Reset"),
    ])
    expect(testIdText(snapshots[3]?.dom ?? "", "api-value")).toBe('["bruegel"]')
  })

  test("defaultValue highlights the selected item when opened", async () => {
    await expectParity(select, { defaultValue: ["goya"] }, [clickTrigger, press("ArrowDown"), press("Enter")])
  })

  test("defaultOpen renders it open", async () => {
    await expectParity(select, { defaultOpen: true }, [press("Escape")])
  })

  test("disabled ignores the trigger", async () => {
    await expectParity(select, { disabled: true }, [
      { name: "force click trigger", run: () => userEvent.click(page.getByRole("combobox"), { force: true }) },
    ])
  })

  test("readOnly does not open", async () => {
    await expectParity(select, { readOnly: true }, [clickTrigger, focusTrigger, press("ArrowDown")])
  })

  test("placement top and sameWidth position the content", async () => {
    await expectParity(select, { positioning: { placement: "top", sameWidth: true } }, [clickTrigger])
  })

  test("a portalled content works the same", async () => {
    await expectParity(select, { portalled: true }, [clickTrigger, press("ArrowDown"), press("Enter")])
  })

  test("rtl", async () => {
    await expectParity(select, { dir: "rtl" }, [focusTrigger, press("ArrowRight"), press("ArrowLeft"), press("Enter")])
  })
})

describe("controlled select", () => {
  test("follows the parent when it accepts changes", async () => {
    await expectParity(controlledSelect, { initialValue: [], initialOpen: false, follow: true }, [
      clickTrigger,
      clickItem("Goya"),
      click("Parent Vermeer"),
      click("Parent toggle"),
      click("Parent toggle"),
    ])
  })

  test("ignores user changes when the parent does not follow", async () => {
    await expectParity(controlledSelect, { initialValue: ["bosch"], initialOpen: false, follow: false }, [
      clickTrigger,
      click("Parent toggle"),
      clickItem("Goya"),
      click("Parent Vermeer"),
      click("Parent toggle"),
    ])
  })
})
