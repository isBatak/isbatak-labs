import { page, userEvent } from "vitest/browser"

import ArkControlledMenu from "./fixtures/ark-menu-controlled.tsx"
import CompiledArkControlledMenu from "./fixtures/ark-menu-controlled.tsx?zag=compiled"
import ArkNestedMenu from "./fixtures/ark-menu-nested.tsx"
import CompiledArkNestedMenu from "./fixtures/ark-menu-nested.tsx?zag=compiled"
import ArkMenu from "./fixtures/ark-menu.tsx"
import CompiledArkMenu from "./fixtures/ark-menu.tsx?zag=compiled"
import { expectParity, runVariant, type Step } from "./harness.tsx"

const menu = { runtime: ArkMenu, compiled: CompiledArkMenu as typeof ArkMenu }
const controlledMenu = {
  runtime: ArkControlledMenu,
  compiled: CompiledArkControlledMenu as typeof ArkControlledMenu,
}
const nested = { runtime: ArkNestedMenu, compiled: CompiledArkNestedMenu as typeof ArkNestedMenu }
const withoutStrictMode = { strict: false }

const trigger = () => page.getByRole("button", { name: /^Paintings/ })

const clickTrigger: Step = { name: "click trigger", run: () => userEvent.click(trigger()) }

const focusTrigger: Step = { name: "focus trigger", run: () => trigger().element().focus() }

const click = (name: string): Step => ({
  name: `click ${name}`,
  run: () => userEvent.click(page.getByRole("button", { name, exact: true })),
})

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

const rightClick = (name: string): Step => ({
  name: `right click ${name}`,
  run: () => userEvent.click(page.getByText(name, { exact: true }), { button: "right" }),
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

describe("ark menu", () => {
  test("the compiled variant runs Ark's useMenu and usePresence through the compiler", () => {
    expect([...(globalThis.__zagCompiledModules ?? [])].sort()).toEqual([
      "dist/components/menu/use-menu.js",
      "dist/components/presence/use-presence.js",
    ])
  })

  test("clicking the trigger opens it and clicking an item selects it, closes and returns focus", async () => {
    const snapshots = await expectParity(menu, {}, [parkPointer, clickTrigger, clickItem("Vermeer")])
    expect(calls(snapshots)[2]?.[1]).toContain('onOpenChange {"open":true}')
    expect(calls(snapshots)[3]?.[1]).toContain('onSelect {"value":"vermeer"}')
    expect(testIdText(snapshots[3]?.dom ?? "", "api-open")).toBe("false")
  })

  test("hovering items highlights them and leaving clears the highlight", async () => {
    await expectParity(menu, {}, [
      parkPointer,
      clickTrigger,
      hoverItem("Bosch"),
      hoverItem("Goya"),
      hoverItem("Bruegel"),
      forceClick("Outside"),
    ])
  })

  test("keyboard: ArrowDown opens on the first item, arrows skip disabled items, Enter selects", async () => {
    const snapshots = await expectParity(menu, {}, [
      parkPointer,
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
    await expectParity(menu, {}, [
      parkPointer,
      focusTrigger,
      press("ArrowUp"),
      press("Home"),
      press("End"),
      press("Escape"),
    ])
  })

  test("loopFocus wraps the highlight", async () => {
    await expectParity(menu, { loopFocus: true }, [
      parkPointer,
      focusTrigger,
      press("ArrowUp"),
      press("ArrowDown"),
      press("ArrowUp"),
      press("Escape"),
    ])
  })

  test("typeahead highlights matching items and repeated keys cycle", async () => {
    const snapshots = await expectParity(menu, {}, [
      parkPointer,
      focusTrigger,
      press("Enter"),
      type("v"),
      type("b"),
      type("r"),
    ])
    expect(testIdText(snapshots[4]?.dom ?? "", "api-highlighted")).toBe("vermeer")
  })

  test("Escape closes and returns focus to the trigger", async () => {
    const snapshots = await expectParity(menu, {}, [parkPointer, clickTrigger, press("Escape")])
    expect(calls(snapshots)[3]?.[1]).toContain('onOpenChange {"open":false}')
  })

  test("a click outside closes it, and clicking the trigger again closes it", async () => {
    await expectParity(menu, {}, [parkPointer, clickTrigger, forceClick("Outside"), clickTrigger, clickTrigger])
  })

  test("Tab closes it", async () => {
    await expectParity(menu, {}, [parkPointer, clickTrigger, press("Tab")])
  })

  test("closeOnSelect per item and per machine, and a disabled item", async () => {
    await expectParity(menu, {}, [
      parkPointer,
      clickTrigger,
      clickItem("Goya"),
      forceClick("Bruegel"),
      clickItem("Bosch"),
    ])
    await expectParity(menu, { closeOnSelect: false }, [
      parkPointer,
      clickTrigger,
      clickItem("Vermeer"),
      press("Escape"),
    ])
  })

  test("checkbox and radio items fire their callbacks", async () => {
    const snapshots = await expectParity(menu, { closeOnSelect: false }, [
      parkPointer,
      clickTrigger,
      clickItem("Framed"),
      clickItem("Romantic"),
      clickItem("Framed"),
      clickItem("Baroque"),
    ])
    expect(calls(snapshots)[3]?.[1]).toContain("framed true")
    expect(calls(snapshots)[4]?.[1]).toContain('school "romantic"')
  })

  test("api methods from Menu.Context open, close and highlight", async () => {
    await expectParity(menu, {}, [parkPointer, click("Set open"), click("Highlight Vermeer"), click("Set closed")])
  })

  test("the context trigger opens it at the pointer, moves on a second right click and an item click closes it", async () => {
    const snapshots = await expectParity(menu, { contextMenu: true }, [
      parkPointer,
      rightClick("Canvas"),
      rightClick("Canvas"),
      clickItem("Bosch"),
    ])
    expect(testIdText(snapshots[2]?.dom ?? "", "api-open")).toBe("true")
  })

  test("defaultOpen and defaultHighlightedValue", async () => {
    await expectParity(menu, { defaultOpen: true }, [parkPointer, press("ArrowDown"), press("Escape")])
    await expectParity(menu, { defaultHighlightedValue: "goya" }, [parkPointer, clickTrigger, press("Enter")])
  })

  test("placement, portal and rtl from the locale provider", async () => {
    await expectParity(menu, { positioning: { placement: "top-end" } }, [parkPointer, clickTrigger])
    await expectParity(menu, { portalled: true }, [parkPointer, clickTrigger, press("ArrowDown"), press("Enter")])
    await expectParity(menu, { locale: "ar-SA" }, [
      parkPointer,
      focusTrigger,
      press("ArrowDown"),
      press("ArrowDown"),
      press("Enter"),
    ])
  })

  test("lazyMount and unmountOnExit", async () => {
    await expectParity(menu, { lazyMount: true, unmountOnExit: true }, [
      parkPointer,
      clickTrigger,
      press("ArrowDown"),
      press("Escape"),
    ])
  })
})

describe("ark controlled menu", () => {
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

describe("ark nested menu", () => {
  beforeAll(async () => {
    await runVariant(nested.runtime, {}, [], withoutStrictMode)
    await runVariant(nested.compiled, {}, [], withoutStrictMode)
  })

  test("under StrictMode the submenus never link, the same as the runtime", async () => {
    const snapshots = await expectParity(nested, {}, [
      parkPointer,
      focusTrigger,
      press("Enter"),
      press("ArrowDown"),
      press("ArrowRight"),
    ])
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "school-open")).toBe("false")
  })

  test("the keyboard opens all three levels and selecting in the last closes every level", async () => {
    const snapshots = await expectParity(
      nested,
      {},
      [
        parkPointer,
        focusTrigger,
        press("Enter"),
        press("ArrowDown"),
        press("ArrowRight"),
        press("ArrowDown"),
        press("ArrowRight"),
        press("ArrowDown"),
        press("Enter"),
      ],
      withoutStrictMode,
    )
    expect(testIdText(snapshots[7]?.dom ?? "", "era-open")).toBe("true")
    expect(calls(snapshots).at(-1)?.[1]).toContain('era onSelect {"value":"renaissance"}')
    expect(testIdText(snapshots.at(-1)?.dom ?? "", "root-open")).toBe("false")
    expect(snapshots.at(-1)?.focus).toContain("button#root:trigger")
  })

  test("ArrowLeft and Escape close one level at a time", async () => {
    const snapshots = await expectParity(
      nested,
      {},
      [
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
      ],
      withoutStrictMode,
    )
    expect(testIdText(snapshots[8]?.dom ?? "", "era-open")).toBe("false")
    expect(testIdText(snapshots[8]?.dom ?? "", "school-open")).toBe("true")
  })

  test("the pointer opens submenus through the intent polygon and selects", async () => {
    const snapshots = await expectParity(
      nested,
      {},
      [
        parkPointer,
        clickTrigger,
        hoverItem("Schools"),
        wait(300),
        hoverItem("Romantic"),
        hoverItem("Eras"),
        wait(300),
        hoverItem("Golden Age"),
        clickItem("Golden Age"),
      ],
      withoutStrictMode,
    )
    expect(calls(snapshots).at(-1)?.[1]).toContain('era onSelect {"value":"golden-age"}')
  })

  test("hovering a sibling closes the submenu and a click outside closes every level", async () => {
    await expectParity(
      nested,
      {},
      [
        parkPointer,
        clickTrigger,
        hoverItem("Schools"),
        wait(300),
        hoverItem("Vermeer"),
        wait(300),
        hoverItem("Schools"),
        wait(300),
        forceClick("Outside"),
      ],
      withoutStrictMode,
    )
  })

  test("clicking a trigger item opens the submenu, and typeahead stays in it", async () => {
    await expectParity(
      nested,
      {},
      [parkPointer, clickTrigger, clickItem("Schools"), type("r"), press("Escape")],
      withoutStrictMode,
    )
  })

  test("loopFocus wraps the submenu highlight", async () => {
    await expectParity(
      nested,
      { loopFocus: true },
      [
        parkPointer,
        focusTrigger,
        press("Enter"),
        press("ArrowDown"),
        press("ArrowRight"),
        press("ArrowUp"),
        press("ArrowDown"),
      ],
      withoutStrictMode,
    )
  })

  test("portalled submenus work the same", async () => {
    await expectParity(
      nested,
      { portalled: true },
      [
        parkPointer,
        focusTrigger,
        press("Enter"),
        press("ArrowDown"),
        press("ArrowRight"),
        press("ArrowDown"),
        press("ArrowRight"),
        press("Escape"),
        forceClick("Outside"),
      ],
      withoutStrictMode,
    )
  })
})
