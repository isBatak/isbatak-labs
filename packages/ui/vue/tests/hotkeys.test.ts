import { afterEach, expect, it, vi } from "vitest"
import { defineComponent, ref } from "vue"
import { createHotkeyStore, useHotkeys, type UseHotkeysCommand } from "../src/components/hotkeys"
import { mount, settle, unmountAll } from "./mount"

afterEach(unmountAll)

const press = (key: string) => {
  const code = `Key${key.toUpperCase()}`
  document.dispatchEvent(new KeyboardEvent("keydown", { key, code, bubbles: true }))
  document.dispatchEvent(new KeyboardEvent("keyup", { key, code, bubbles: true }))
}

it("calls the latest action, follows a changed key and stops on unmount", async () => {
  const store = createHotkeyStore()
  const first = vi.fn()
  const second = vi.fn()
  const commands = ref<UseHotkeysCommand[]>([{ hotkey: "e", action: first }])
  const mounted = ref(true)
  const Shortcuts = defineComponent({
    setup() {
      useHotkeys(() => ({ commands: commands.value, store }))
      return () => null
    },
  })
  mount(`<Shortcuts v-if="mounted" />`, { Shortcuts }, { mounted })
  await settle()
  press("e")
  expect(first).toHaveBeenCalledTimes(1)

  commands.value = [{ hotkey: "e", action: second }]
  await settle()
  press("e")
  expect(first).toHaveBeenCalledTimes(1)
  expect(second).toHaveBeenCalledTimes(1)

  commands.value = [{ hotkey: "h", action: second }]
  await settle()
  press("e")
  expect(second).toHaveBeenCalledTimes(1)
  press("h")
  expect(second).toHaveBeenCalledTimes(2)

  mounted.value = false
  await settle()
  press("h")
  expect(second).toHaveBeenCalledTimes(2)
})
