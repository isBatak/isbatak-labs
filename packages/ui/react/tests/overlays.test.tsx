import { act, type ReactNode, StrictMode, useState } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest"
import { Dialog } from "../src/components/dialog"
import { Menu } from "../src/components/menu"
import { Popover } from "../src/components/popover"
import { Portal } from "../src/components/portal"
import { Presence } from "../src/components/presence"
import { createToaster, Toaster } from "../src/components/toast"
import { Tour, useTour } from "../src/components/tour"

beforeAll(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
})

const settle = (ms = 60) => act(async () => void (await new Promise((resolve) => setTimeout(resolve, ms))))

const unmounts: VoidFunction[] = []
afterEach(() => {
  for (const unmount of unmounts.splice(0)) unmount()
})

async function mount(node: ReactNode) {
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container)
  act(() => root.render(<StrictMode>{node}</StrictMode>))
  unmounts.push(() => {
    act(() => root.unmount())
    container.remove()
  })
  await settle()
}

const find = (text: string) =>
  [...document.querySelectorAll<HTMLElement>("button, [role=menuitem], [role=menuitemradio]")].find(
    (el) => el.textContent === text,
  )!

async function click(text: string) {
  act(() => find(text).click())
  await settle()
}

async function press(key: string) {
  act(() => void document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true })))
  await settle()
}

const open = (selector: string) => document.querySelectorAll(`${selector}[data-state=open]`).length

describe("nested overlays", () => {
  it("closes one layer per Escape", async () => {
    await mount(
      <Dialog.Root lazyMount unmountOnExit>
        <Dialog.Trigger>Open dialog</Dialog.Trigger>
        <Portal>
          <Dialog.Positioner>
            <Dialog.Content>
              <Dialog.Title>Dialog</Dialog.Title>
              <Popover.Root>
                <Popover.Trigger>Open popover</Popover.Trigger>
                <Portal>
                  <Popover.Positioner>
                    <Popover.Content>
                      <button type="button">Inside</button>
                    </Popover.Content>
                  </Popover.Positioner>
                </Portal>
              </Popover.Root>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>,
    )
    expect(document.querySelector("[data-dialog-content]")).toBeNull()
    await click("Open dialog")
    await click("Open popover")
    expect([open("[data-dialog-content]"), open("[data-popover-content]")]).toEqual([1, 1])
    await press("Escape")
    expect([open("[data-dialog-content]"), open("[data-popover-content]")]).toEqual([1, 0])
    await press("Escape")
    expect(document.querySelector("[data-dialog-content]")).toBeNull()
  })

  it("keeps a dialog open that a menu item opened", async () => {
    function Demo() {
      const [isOpen, setOpen] = useState(false)
      return (
        <>
          <Menu.Root>
            <Menu.Trigger>File</Menu.Trigger>
            <Menu.Positioner>
              <Menu.Content>
                <Menu.Item value="rename" onSelect={() => setOpen(true)}>
                  Rename
                </Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Menu.Root>
          <Dialog.Root open={isOpen} onOpenChange={(details) => setOpen(details.open)}>
            <Dialog.Positioner>
              <Dialog.Content>
                <Dialog.Title>Rename</Dialog.Title>
              </Dialog.Content>
            </Dialog.Positioner>
          </Dialog.Root>
        </>
      )
    }
    await mount(<Demo />)
    await click("File")
    await click("Rename")
    expect([open("[data-menu-content]"), open("[data-dialog-content]")]).toEqual([0, 1])
  })
})

describe("menu", () => {
  it("links a menu inside another as its submenu", async () => {
    const onSelect = vi.fn()
    await mount(
      <Menu.Root onSelect={onSelect}>
        <Menu.Trigger>File</Menu.Trigger>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Root>
              <Menu.TriggerItem>Share</Menu.TriggerItem>
              <Menu.Positioner>
                <Menu.Content>
                  <Menu.Item value="email">Email</Menu.Item>
                </Menu.Content>
              </Menu.Positioner>
            </Menu.Root>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>,
    )
    await click("File")
    expect(find("Share").getAttribute("role")).toBe("menuitem")
    await click("Share")
    expect(open("[data-menu-content]")).toBe(2)
    await click("Email")
    expect(open("[data-menu-content]")).toBe(0)
  })

  it("holds the items in a list", async () => {
    await mount(
      <Menu.Root open>
        <Menu.Positioner>
          <Menu.Content>
            <Menu.Item value="one">One</Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>,
    )
    expect(document.querySelector("[data-menu-content] > [data-menu-list] > [data-menu-item]")).not.toBeNull()
  })
})

describe("presence", () => {
  it("mounts on the first show and unmounts after hiding", async () => {
    function Demo() {
      const [present, setPresent] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setPresent(!present)}>
            Toggle
          </button>
          <Presence present={present} lazyMount unmountOnExit data-panel>
            Panel
          </Presence>
        </>
      )
    }
    await mount(<Demo />)
    expect(document.querySelector("[data-panel]")).toBeNull()
    await click("Toggle")
    expect(document.querySelector("[data-panel]")!.textContent).toBe("Panel")
    await click("Toggle")
    expect(document.querySelector("[data-panel]")).toBeNull()
  })
})

describe("toast", () => {
  it("measures the toast from its content", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const toaster = createToaster({ placement: "bottom-end" })
    await mount(<Toaster toaster={toaster} />)
    act(() => void toaster.create({ title: "Saved", description: "All good" }))
    await settle()
    expect(document.querySelector("[data-toast-content]")!.textContent).toBe("SavedAll good")
    expect(document.querySelector("[data-toast-root]")!.hasAttribute("data-mounted")).toBe(true)
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })
})

describe("tour", () => {
  it("walks its steps from the value of useTour", async () => {
    function Demo() {
      const tour = useTour({
        steps: [
          { id: "one", type: "dialog", title: "First", description: "", actions: [{ label: "Next", action: "next" }] },
          {
            id: "two",
            type: "dialog",
            title: "Second",
            description: "",
            actions: [{ label: "Back", action: "previous" }],
          },
        ],
      })
      return (
        <>
          <button type="button" onClick={() => tour.api.start()}>
            Start
          </button>
          <Tour.Root tour={tour}>
            <Tour.Positioner>
              <Tour.Content>
                <Tour.Title />
                <Tour.Actions>
                  {(actions) => actions.map((action) => <Tour.ActionTrigger key={action.label} action={action} />)}
                </Tour.Actions>
              </Tour.Content>
            </Tour.Positioner>
          </Tour.Root>
        </>
      )
    }
    await mount(<Demo />)
    const title = () => document.querySelector("[data-tour-title]")?.textContent
    await click("Start")
    expect(title()).toBe("First")
    await click("Next")
    expect(title()).toBe("Second")
    await click("Back")
    expect(title()).toBe("First")
  })
})
