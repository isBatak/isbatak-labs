import { afterEach, expect, it, vi } from "vitest"
import { createHotkeyStore, type UseHotkeysCommand } from "../src/components/hotkeys"
import Shortcuts from "./hotkeys.svelte"
import { mount, settle, unmountAll } from "./mount.svelte"

afterEach(unmountAll)

const press = (key: string) => {
  const code = `Key${key.toUpperCase()}`
  document.dispatchEvent(new KeyboardEvent("keydown", { key, code, bubbles: true }))
  document.dispatchEvent(new KeyboardEvent("keyup", { key, code, bubbles: true }))
}

it("calls the latest action, follows a changed key and stops on unmount", async () => {
  const first = vi.fn()
  const second = vi.fn()
  let state = $state.raw<{ commands: UseHotkeysCommand[]; mounted: boolean }>({
    commands: [{ hotkey: "e", action: first }],
    mounted: true,
  })
  const read = () => state
  mount(`{#if read().mounted}<Shortcuts commands={read().commands} {store} />{/if}`, {
    Shortcuts,
    read,
    store: createHotkeyStore(),
  })
  await settle()
  press("e")
  expect(first).toHaveBeenCalledTimes(1)

  state = { commands: [{ hotkey: "e", action: second }], mounted: true }
  await settle()
  press("e")
  expect(first).toHaveBeenCalledTimes(1)
  expect(second).toHaveBeenCalledTimes(1)

  state = { commands: [{ hotkey: "h", action: second }], mounted: true }
  await settle()
  press("e")
  expect(second).toHaveBeenCalledTimes(1)
  press("h")
  expect(second).toHaveBeenCalledTimes(2)

  state = { commands: state.commands, mounted: false }
  await settle()
  press("h")
  expect(second).toHaveBeenCalledTimes(2)
})
