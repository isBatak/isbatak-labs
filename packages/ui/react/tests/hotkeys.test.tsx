import { createHotkeyStore, useHotkeys, type UseHotkeysCommand } from "@isbatak/react-ui/hotkeys"
import { SearchInput } from "@isbatak/react-ui/search-input"
import { act, type ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { expect, test, vi } from "vitest"

const press = (target: EventTarget, key: string) =>
  act(async () => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, code: `Key${key.toUpperCase()}`, bubbles: true }))
    target.dispatchEvent(new KeyboardEvent("keyup", { key, code: `Key${key.toUpperCase()}`, bubbles: true }))
  })

async function mount(node: ReactNode) {
  const container = document.body.appendChild(document.createElement("div"))
  const root = createRoot(container)
  await act(async () => root.render(node))
  return { container, render: (next: ReactNode) => act(async () => root.render(next)) }
}

test("useHotkeys calls the latest action, follows a changed key and stops on unmount", async () => {
  const store = createHotkeyStore()
  function Shortcuts({ commands }: { commands: UseHotkeysCommand[] }) {
    useHotkeys({ commands, store })
    return null
  }
  const first = vi.fn()
  const second = vi.fn()
  const { render } = await mount(<Shortcuts commands={[{ hotkey: "e", action: first }]} />)
  await press(document, "e")
  expect(first).toHaveBeenCalledTimes(1)

  await render(<Shortcuts commands={[{ hotkey: "e", action: second }]} />)
  await press(document, "e")
  expect(first).toHaveBeenCalledTimes(1)
  expect(second).toHaveBeenCalledTimes(1)

  await render(<Shortcuts commands={[{ hotkey: "h", action: second }]} />)
  await press(document, "e")
  expect(second).toHaveBeenCalledTimes(1)
  await press(document, "h")
  expect(second).toHaveBeenCalledTimes(2)

  await render(null)
  await press(document, "h")
  expect(second).toHaveBeenCalledTimes(2)
})

test("a search input submits its value and clears", async () => {
  const onValueChange = vi.fn()
  const { container } = await mount(
    <form>
      <SearchInput.Root name="query" defaultValue="tabs" onValueChange={onValueChange}>
        <SearchInput.Input />
        <SearchInput.ClearTrigger>Clear</SearchInput.ClearTrigger>
      </SearchInput.Root>
    </form>,
  )
  const form = container.querySelector("form")!
  const clear = container.querySelector("button")!
  expect(new FormData(form).get("query")).toBe("tabs")
  await act(async () => clear.click())
  expect(new FormData(form).get("query")).toBe("")
  expect(clear.hidden).toBe(true)
  expect(document.activeElement).toBe(container.querySelector("input"))
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ value: "" })
})
