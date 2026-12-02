import { page, userEvent } from "vitest/browser"

import ControlledMenu from "./fixtures/menu-controlled.tsx"
import CompiledControlledMenu from "./fixtures/menu-controlled.tsx?zag=compiled"
import Menu from "./fixtures/menu.tsx"
import CompiledMenu from "./fixtures/menu.tsx?zag=compiled"
import { expectParity, type Step } from "./harness.tsx"

const menu = { runtime: Menu, compiled: CompiledMenu as typeof Menu }
const controlledMenu = {
  runtime: ControlledMenu,
  compiled: CompiledControlledMenu as typeof ControlledMenu,
}

const trigger = () => page.getByRole("button", { name: /^Paintings/ })

const clickTrigger: Step = { name: "click trigger", run: () => userEvent.click(trigger()) }

const focusTrigger: Step = { name: "focus trigger", run: () => trigger().element().focus() }

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

const waitForScrollFrames = async () => {
  for (let frame = 0; frame < 15; frame++) await new Promise((resolve) => requestAnimationFrame(resolve))
}

const menuItem = (name: string) => page.getByText(name, { exact: true })

const clickItem = (name: string): Step => ({
  name: `click item ${name}`,
  run: async () => {
    await waitForScrollFrames()
    await userEvent.click(menuItem(name))
  },
})

const hoverItem = (name: string): Step => ({
  name: `hover item ${name}`,
  run: async () => {
    await waitForScrollFrames()
    await userEvent.hover(menuItem(name))
  },
})

const forceClick = (name: string): Step => ({
  name: `force click ${name}`,
  run: () => userEvent.click(page.getByText(name, { exact: true }), { force: true }),
})

const rightClick = (name: string): Step => ({
  name: `right click ${name}`,
  run: () => userEvent.click(page.getByText(name, { exact: true }), { button: "right" }),
})

const press = (key: string): Step => ({ name: key, run: () => userEvent.keyboard(`{${key}}`) })

const type = (text: string): Step => ({ name: `type ${text}`, run: () => userEvent.keyboard(text) })

const calls = (snapshots: { step: string; calls: string[] }[]) =>
  snapshots.map((snapshot) => [snapshot.step, snapshot.calls])

const testIdText = (dom: string, testId: string) => {
  const text = new RegExp(`data-testid="${testId}">\\n\\s*("(?:[^"\\\\]|\\\\.)*")`).exec(dom)?.[1]
  return text === undefined ? undefined : (JSON.parse(text) as string)
}

describe("menu", () => {
  test("clicking the trigger opens it and clicking an item selects it, closes and returns focus", async () => {
    const snapshots = await expectParity(menu, {}, [clickTrigger, clickItem("Vermeer")])
    expect(calls(snapshots)[1]?.[1]).toContain('onOpenChange {"open":true}')
    expect(calls(snapshots)[2]?.[1]).toContain('onSelect {"value":"vermeer"}')
    expect(testIdText(snapshots[2]?.dom ?? "", "api-open")).toBe("false")
    expect(snapshots[2]?.focus).toContain("button#menu:trigger")
  })

  test("hovering items highlights them and leaving clears the highlight", async () => {
    await expectParity(menu, {}, [
      clickTrigger,
      hoverItem("Bosch"),
      hoverItem("Goya"),
      hoverItem("Bruegel"),
      forceClick("Outside"),
    ])
  })

  test("keyboard: ArrowDown opens on the first item, arrows skip disabled items, Enter selects", async () => {
    const snapshots = await expectParity(menu, {}, [
      focusTrigger,
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowDown"),
      press("ArrowUp"),
      press("Enter"),
    ])
    expect(calls(snapshots).at(-1)?.[1]).toContain('onSelect {"value":"goya"}')
  })

  test("keyboard: ArrowUp opens on the last item, Home and End move the highlight", async () => {
    await expectParity(menu, {}, [focusTrigger, press("ArrowUp"), press("Home"), press("End"), press("Escape")])
  })

  test("Enter and Space on the trigger open it", async () => {
    await expectParity(menu, {}, [focusTrigger, press("Enter"), press("Escape"), press(" "), press("Escape")])
  })

  test("loopFocus wraps the highlight", async () => {
    await expectParity(menu, { loopFocus: true }, [
      focusTrigger,
      press("ArrowUp"),
      press("ArrowDown"),
      press("ArrowUp"),
      press("Escape"),
    ])
  })

  test("typeahead highlights matching items and repeated keys cycle", async () => {
    const snapshots = await expectParity(menu, {}, [focusTrigger, press("Enter"), type("v"), type("b"), type("r")])
    expect(testIdText(snapshots[3]?.dom ?? "", "api-highlighted")).toBe("vermeer")
  })

  test("typeahead false ignores printable keys", async () => {
    await expectParity(menu, { typeahead: false }, [focusTrigger, press("Enter"), type("v")])
  })

  test("Escape closes and returns focus to the trigger", async () => {
    const snapshots = await expectParity(menu, {}, [clickTrigger, press("Escape")])
    expect(calls(snapshots)[2]?.[1]).toContain('onOpenChange {"open":false}')
  })

  test("a click outside closes it", async () => {
    await expectParity(menu, {}, [clickTrigger, forceClick("Outside")])
  })

  test("clicking the trigger again closes it", async () => {
    await expectParity(menu, {}, [clickTrigger, clickTrigger])
  })

  test("Tab closes it", async () => {
    await expectParity(menu, {}, [clickTrigger, press("Tab")])
  })

  test("an item with closeOnSelect false keeps it open", async () => {
    await expectParity(menu, {}, [clickTrigger, clickItem("Goya"), clickItem("Bosch")])
  })

  test("closeOnSelect false on the machine keeps it open for every item", async () => {
    await expectParity(menu, { closeOnSelect: false }, [clickTrigger, clickItem("Vermeer"), press("Escape")])
  })

  test("a disabled item does nothing", async () => {
    await expectParity(menu, {}, [clickTrigger, forceClick("Bruegel"), press("Escape")])
  })

  test("checkbox and radio items fire onCheckedChange", async () => {
    const snapshots = await expectParity(menu, { closeOnSelect: false }, [
      clickTrigger,
      clickItem("Framed"),
      clickItem("Romantic"),
      clickItem("Framed"),
      clickItem("Baroque"),
    ])
    expect(calls(snapshots)[2]?.[1]).toContain("framed true")
    expect(calls(snapshots)[3]?.[1]).toContain('school "romantic"')
  })

  test("Enter on a checkbox item toggles it", async () => {
    await expectParity(menu, {}, [focusTrigger, press("ArrowUp"), press("ArrowUp"), press("ArrowUp"), press("Enter")])
  })

  test("api methods open, close and highlight", async () => {
    await expectParity(menu, {}, [click("Set open"), click("Highlight Vermeer"), click("Set closed")])
  })

  test("the context trigger opens it at the pointer and an item click closes it", async () => {
    const snapshots = await expectParity(menu, { contextMenu: true }, [rightClick("Canvas"), clickItem("Bosch")])
    expect(testIdText(snapshots[1]?.dom ?? "", "api-open")).toBe("true")
  })

  test("a second right click moves the context menu", async () => {
    await expectParity(menu, { contextMenu: true }, [rightClick("Canvas"), rightClick("Canvas"), press("Escape")])
  })

  test("defaultOpen renders it open", async () => {
    await expectParity(menu, { defaultOpen: true }, [press("ArrowDown"), press("Escape")])
  })

  test("defaultHighlightedValue highlights an item when opened", async () => {
    await expectParity(menu, { defaultHighlightedValue: "goya" }, [clickTrigger, press("Enter")])
  })

  test("placement top positions the content", async () => {
    await expectParity(menu, { positioning: { placement: "top-end" } }, [clickTrigger])
  })

  test("a portalled content works the same", async () => {
    await expectParity(menu, { portalled: true }, [clickTrigger, press("ArrowDown"), press("Enter")])
  })

  test("rtl", async () => {
    await expectParity(menu, { dir: "rtl" }, [focusTrigger, press("ArrowDown"), press("ArrowDown"), press("Enter")])
  })

  test("aria-label", async () => {
    await expectParity(menu, { "aria-label": "Painting actions" }, [clickTrigger])
  })
})

describe("controlled menu", () => {
  test("follows the parent when it accepts changes", async () => {
    await expectParity(controlledMenu, { initialOpen: false, initialHighlighted: null, follow: true }, [
      clickTrigger,
      press("ArrowDown"),
      click("Parent Goya"),
      press("Enter"),
      click("Parent toggle"),
      click("Parent toggle"),
    ])
  })

  test("ignores user changes when the parent does not follow", async () => {
    await expectParity(controlledMenu, { initialOpen: false, initialHighlighted: "bosch", follow: false }, [
      clickTrigger,
      click("Parent toggle"),
      press("ArrowDown"),
      click("Parent Goya"),
      press("Escape"),
      click("Parent toggle"),
    ])
  })
})
