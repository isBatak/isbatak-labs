import { page, userEvent } from "vitest/browser"

import MixedNestedMenu from "./fixtures/menu-nested-mixed.tsx"
import CompiledMixedNestedMenu from "./fixtures/menu-nested-mixed.tsx?zag=compiled"
import NestedMenu from "./fixtures/menu-nested.tsx"
import CompiledNestedMenu from "./fixtures/menu-nested.tsx?zag=compiled"
import { expectParity, runVariant, type Step } from "./harness.tsx"

const nested = { runtime: NestedMenu, compiled: CompiledNestedMenu as typeof NestedMenu }
const mixed = { runtime: MixedNestedMenu, compiled: CompiledMixedNestedMenu as typeof MixedNestedMenu }

const trigger = () => page.getByRole("button", { name: "Paintings", exact: true })

const clickTrigger: Step = { name: "click trigger", run: () => userEvent.click(trigger()) }

const focusTrigger: Step = { name: "focus trigger", run: () => trigger().element().focus() }

const waitFrames = async (count: number) => {
  for (let frame = 0; frame < count; frame++) await new Promise((resolve) => requestAnimationFrame(resolve))
}

const wait = (ms: number): Step => ({
  name: `wait ${ms}ms`,
  run: () => new Promise((resolve) => setTimeout(resolve, ms)),
})

const menuItem = (name: string) => page.getByText(name, { exact: true })

const clickItem = (name: string): Step => ({
  name: `click item ${name}`,
  run: async () => {
    await waitFrames(15)
    await userEvent.click(menuItem(name))
  },
})

const hoverItem = (name: string): Step => ({
  name: `hover item ${name}`,
  run: async () => {
    await waitFrames(15)
    await userEvent.hover(menuItem(name))
  },
})

const forceClick = (name: string): Step => ({
  name: `force click ${name}`,
  run: async () => {
    await waitFrames(15)
    await userEvent.click(page.getByText(name, { exact: true }), { force: true })
  },
})

const parkPointer: Step = {
  name: "park pointer",
  run: () => userEvent.hover(page.getByRole("button", { name: "Outside", exact: true })),
}

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const type = (text: string): Step => ({ name: `type ${text}`, run: () => userEvent.keyboard(text) })

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) => {
  const text = new RegExp(`data-testid="${testId}">\\n\\s*("(?:[^"\\\\]|\\\\.)*")`).exec(dom)?.[1]
  return text === undefined ? undefined : (JSON.parse(text) as string)
}

describe("nested menu", () => {
  beforeAll(async () => {
    await runVariant(nested.runtime, {}, [])
    await runVariant(nested.compiled, {}, [])
  })

  test("ArrowRight on a trigger item opens the submenu and ArrowLeft closes it", async () => {
    const snapshots = await expectParity(nested, {}, [
      parkPointer,
      focusTrigger,
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowRight"),
      press("ArrowDown"),
      press("ArrowLeft"),
      press("Escape"),
    ])
    expect(testIdText(snapshots[5]?.dom ?? "", "school-open")).toBe("true")
    expect(testIdText(snapshots[7]?.dom ?? "", "school-open")).toBe("false")
    expect(testIdText(snapshots[7]?.dom ?? "", "root-open")).toBe("true")
  })

  test("Enter on a trigger item opens the submenu and selecting an item closes every level", async () => {
    const snapshots = await expectParity(nested, {}, [
      parkPointer,
      focusTrigger,
      press("Enter"),
      press("ArrowDown"),
      press("Enter"),
      press("End"),
      press("Enter"),
    ])
    expect(calls(snapshots).at(-1)?.[1]).toContain('school onSelect {"value":"romantic"}')
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "root-open")).toBe("false")
    expect(snapshots.at(-1)?.focus).toContain("button#root:trigger")
  })

  test("three levels open with the keyboard and Escape closes one level at a time", async () => {
    const snapshots = await expectParity(nested, {}, [
      parkPointer,
      focusTrigger,
      press("Enter"),
      press("ArrowDown"),
      press("ArrowRight"),
      press("ArrowDown"),
      press("ArrowRight"),
      press("ArrowDown"),
      press("Escape"),
      press("Escape"),
      press("Escape"),
    ])
    expect(testIdText(snapshots[7]?.dom ?? "", "era-open")).toBe("true")
  })

  test("hovering a trigger item opens the submenu and clicking a submenu item selects it", async () => {
    const snapshots = await expectParity(nested, {}, [
      parkPointer,
      clickTrigger,
      hoverItem("Schools"),
      wait(300),
      hoverItem("Baroque"),
      clickItem("Baroque"),
    ])
    expect(testIdText(snapshots[4]?.dom ?? "", "school-open")).toBe("true")
    expect(calls(snapshots).at(-1)?.[1]).toContain('school onSelect {"value":"baroque"}')
  })

  test("moving the pointer from the trigger item into the submenu keeps it open", async () => {
    await expectParity(nested, {}, [
      parkPointer,
      clickTrigger,
      hoverItem("Schools"),
      wait(300),
      hoverItem("Romantic"),
      hoverItem("Eras"),
      wait(300),
      hoverItem("Renaissance"),
      clickItem("Renaissance"),
    ])
  })

  test("hovering a sibling item closes the open submenu", async () => {
    await expectParity(nested, {}, [
      parkPointer,
      clickTrigger,
      hoverItem("Schools"),
      wait(300),
      hoverItem("Vermeer"),
      wait(300),
    ])
  })

  test("clicking a trigger item opens the submenu", async () => {
    await expectParity(nested, {}, [
      parkPointer,
      clickTrigger,
      clickItem("Schools"),
      press("ArrowDown"),
      press("Escape"),
    ])
  })

  test("a click outside closes every level", async () => {
    const snapshots = await expectParity(nested, {}, [
      parkPointer,
      focusTrigger,
      press("Enter"),
      press("ArrowDown"),
      press("ArrowRight"),
      forceClick("Outside"),
    ])
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "school-open")).toBe("false")
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "root-open")).toBe("false")
  })

  test("typeahead in a submenu stays in that submenu", async () => {
    await expectParity(nested, {}, [
      parkPointer,
      focusTrigger,
      press("Enter"),
      press("ArrowDown"),
      press("ArrowRight"),
      type("r"),
    ])
  })

  test("loopFocus wraps the submenu highlight", async () => {
    await expectParity(nested, { loopFocus: true }, [
      parkPointer,
      focusTrigger,
      press("Enter"),
      press("ArrowDown"),
      press("ArrowRight"),
      press("ArrowUp"),
      press("ArrowDown"),
    ])
  })
})

describe("nested menu, compiled between runtime menus", () => {
  beforeAll(async () => {
    await runVariant(mixed.runtime, {}, [])
    await runVariant(mixed.compiled, {}, [])
  })

  test("the keyboard opens all three levels and selecting in the last closes every level", async () => {
    const snapshots = await expectParity(mixed, {}, [
      parkPointer,
      focusTrigger,
      press("Enter"),
      press("ArrowDown"),
      press("ArrowRight"),
      press("ArrowDown"),
      press("ArrowRight"),
      press("ArrowDown"),
      press("Enter"),
    ])
    expect(testIdText(snapshots[7]?.dom ?? "", "era-open")).toBe("true")
    expect(calls(snapshots).at(-1)?.[1]).toContain('era onSelect {"value":"renaissance"}')
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "root-open")).toBe("false")
  })

  test("ArrowLeft and Escape close one level at a time", async () => {
    await expectParity(mixed, {}, [
      parkPointer,
      focusTrigger,
      press("Enter"),
      press("ArrowDown"),
      press("ArrowRight"),
      press("ArrowDown"),
      press("ArrowRight"),
      press("ArrowLeft"),
      press("Escape"),
      press("Escape"),
    ])
  })

  test("the pointer opens submenus through the intent polygon and selects", async () => {
    await expectParity(mixed, {}, [
      parkPointer,
      clickTrigger,
      hoverItem("Schools"),
      wait(300),
      hoverItem("Romantic"),
      hoverItem("Eras"),
      wait(300),
      hoverItem("Golden Age"),
      clickItem("Golden Age"),
    ])
  })

  test("hovering a sibling closes the submenu and a click outside closes every level", async () => {
    await expectParity(mixed, {}, [
      parkPointer,
      clickTrigger,
      hoverItem("Schools"),
      wait(300),
      hoverItem("Vermeer"),
      wait(300),
      hoverItem("Schools"),
      wait(300),
      forceClick("Outside"),
    ])
  })
})
