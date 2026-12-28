import { createSignal, flush, Show } from "solid-js"
import { afterEach, expect, test, vi } from "vitest"
import { createHotkeyStore, useHotkeys, type UseHotkeysCommand } from "../src/components/hotkeys"
import { SearchInput } from "../src/components/search-input"
import { mount, settle, unmountAll } from "./mount"

afterEach(unmountAll)

const press = (key: string) => {
  const code = `Key${key.toUpperCase()}`
  document.dispatchEvent(new KeyboardEvent("keydown", { key, code, bubbles: true }))
  document.dispatchEvent(new KeyboardEvent("keyup", { key, code, bubbles: true }))
  flush()
}

test("useHotkeys calls the latest action, follows a changed key and stops on unmount", async () => {
  const store = createHotkeyStore()
  const first = vi.fn()
  const second = vi.fn()
  const [commands, setCommands] = createSignal<UseHotkeysCommand[]>([{ hotkey: "e", action: first }])
  const [mounted, setMounted] = createSignal(true)
  function Shortcuts() {
    useHotkeys(() => ({ commands: commands(), store }))
    return null
  }
  mount(() => (
    <Show when={mounted()}>
      <Shortcuts />
    </Show>
  ))
  await settle()
  press("e")
  expect(first).toHaveBeenCalledTimes(1)

  setCommands([{ hotkey: "e", action: second }])
  await settle()
  press("e")
  expect(first).toHaveBeenCalledTimes(1)
  expect(second).toHaveBeenCalledTimes(1)

  setCommands([{ hotkey: "h", action: second }])
  await settle()
  press("e")
  expect(second).toHaveBeenCalledTimes(1)
  press("h")
  expect(second).toHaveBeenCalledTimes(2)

  setMounted(false)
  await settle()
  press("h")
  expect(second).toHaveBeenCalledTimes(2)
})

test("a search input submits its value and clears", async () => {
  const onValueChange = vi.fn()
  const { container } = mount(() => (
    <form>
      <SearchInput.Root name="query" defaultValue="tabs" onValueChange={onValueChange}>
        <SearchInput.Input />
        <SearchInput.ClearTrigger>Clear</SearchInput.ClearTrigger>
      </SearchInput.Root>
    </form>
  ))
  await settle()
  const form = container.querySelector("form")!
  const clear = container.querySelector("button")!
  expect(new FormData(form).get("query")).toBe("tabs")
  clear.click()
  await settle()
  expect(new FormData(form).get("query")).toBe("")
  expect(clear.hidden).toBe(true)
  expect(document.activeElement).toBe(container.querySelector("input"))
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith({ value: "" })
})
