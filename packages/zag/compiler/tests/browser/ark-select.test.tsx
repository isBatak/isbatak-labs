import { page, userEvent } from "vitest/browser"

import ArkControlledSelect from "./fixtures/ark-select-controlled.tsx"
import CompiledArkControlledSelect from "./fixtures/ark-select-controlled.tsx?zag=compiled"
import ArkSelect from "./fixtures/ark-select.tsx"
import CompiledArkSelect from "./fixtures/ark-select.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const select = { runtime: ArkSelect, compiled: CompiledArkSelect as typeof ArkSelect }
const controlledSelect = {
  runtime: ArkControlledSelect,
  compiled: CompiledArkControlledSelect as typeof ArkControlledSelect,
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

describe("ark select", () => {
  test("the compiled variant runs Ark's useSelect and usePresence through the compiler", () => {
    expect([...(globalThis.__zagCompiledModules ?? [])].sort()).toEqual([
      "dist/components/presence/use-presence.js",
      "dist/components/select/use-select.js",
    ])
  })

  test("clicking the trigger opens it and clicking an item selects it, closes and returns focus", async () => {
    const snapshots = await expectParity(select, {}, [clickTrigger, clickItem("Goya")])
    expect(calls(snapshots)[2]?.[1]).toContain('onSelect {"value":"goya"}')
    expect(testIdText(snapshots[2]?.dom ?? "", "api-value")).toBe('["goya"]')
    expect(snapshots[2]?.dom).toContain('.selected="goya"')
  })

  test("hovering items highlights them", async () => {
    await expectParity(select, {}, [clickTrigger, hoverItem("Bruegel"), hoverItem("Goya"), hoverItem("Caravaggio")])
  })

  test("keyboard navigation and selection", async () => {
    const snapshots = await expectParity(select, {}, [
      focusTrigger,
      press("ArrowDown"),
      press("ArrowDown"),
      press("End"),
      press("Home"),
      press("Enter"),
    ])
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "api-value")).toBe('["bosch"]')
  })

  test("typeahead in the content, with the buffer carried to the closed trigger", async () => {
    const snapshots = await expectParity(select, {}, [
      focusTrigger,
      press("Enter"),
      type("g"),
      press("Escape"),
      type("v"),
    ])
    expect(testIdText(snapshots[3]?.dom ?? "", "api-highlighted")).toBe("goya")
    expect(testIdText(snapshots[5]?.dom ?? "", "api-value")).toBe("[]")
  })

  test("Escape and a click outside close it", async () => {
    await expectParity(select, {}, [clickTrigger, press("Escape"), clickTrigger, forceClick("Outside")])
  })

  test("multiple keeps it open and toggles items", async () => {
    const snapshots = await expectParity(select, { multiple: true }, [
      clickTrigger,
      clickItem("Goya"),
      clickItem("Bosch"),
      clickItem("Goya"),
    ])
    expect(testIdText(snapshots[3]?.dom ?? "", "api-value")).toBe('["goya","bosch"]')
  })

  test("the clear trigger and api methods change the value", async () => {
    await expectParity(select, {}, [click("Set Goya"), click("Clear value"), click("Set open")])
  })

  test("a form reset restores the initial value", async () => {
    const snapshots = await expectParity(select, { defaultValue: ["bruegel"] }, [
      clickTrigger,
      clickItem("Goya"),
      click("Reset"),
    ])
    expect(testIdText(snapshots[3]?.dom ?? "", "api-value")).toBe('["bruegel"]')
  })

  test("defaultOpen renders it open", async () => {
    await expectParity(select, { defaultOpen: true }, [press("Escape")])
  })

  test("disabled ignores the trigger", async () => {
    await expectParity(select, { disabled: true }, [
      { name: "force click trigger", run: () => userEvent.click(page.getByRole("combobox"), { force: true }) },
    ])
  })

  test("lazyMount renders the content only once it opens, and unmountOnExit removes it", async () => {
    const snapshots = await expectParity(select, { lazyMount: true, unmountOnExit: true }, [
      clickTrigger,
      press("Escape"),
    ])
    expect(snapshots[0]?.dom).not.toContain('role="option"')
    expect(snapshots[1]?.dom).toContain('role="option"')
    expect(snapshots[2]?.dom).not.toContain('role="option"')
  })

  test("a portalled content works the same", async () => {
    await expectParity(select, { portalled: true }, [clickTrigger, press("ArrowDown"), press("Enter")])
  })

  test("rtl through LocaleProvider", async () => {
    await expectParity(select, { locale: "ar-SA" }, [focusTrigger, press("ArrowRight"), press("ArrowLeft")])
  })
})

describe("ark controlled select", () => {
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
