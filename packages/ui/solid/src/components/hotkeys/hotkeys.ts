import { type MaybeAccessor, useEnvironmentContext } from "@isbatak/ark-kit/solid"
import {
  type CommandDefinition,
  createHotkeyStore,
  formatHotkey,
  getPlatform,
  type HotkeyFormatOptions,
  type HotkeyStore,
  normalizeHotkey,
  type Platform,
} from "@zag-js/hotkeys"
import { isEqual } from "@zag-js/utils"
import { createEffect, createSignal, createUniqueId, onSettled } from "solid-js"

const sharedStore = createHotkeyStore()
const initialized = new WeakSet<HotkeyStore>()

/**
 * The store that `useHotkeys` registers on: the one you pass, or one shared by the whole page. Create your own outside
 * the component with `createHotkeyStore`.
 */
export function useHotkeyStore(store: HotkeyStore = sharedStore): HotkeyStore {
  const getRootNode = useEnvironmentContext()
  onSettled(() => {
    if (initialized.has(store)) return
    initialized.add(store)
    store.init({ target: (getRootNode?.() ?? document) as Document | ShadowRoot })
  })
  return store
}

function usePlatform() {
  const [platform, setPlatform] = createSignal<Platform>("windows")
  onSettled(() => void setPlatform(getPlatform()))
  return platform
}

/** Formats a hotkey for the visitor's platform, such as `mod+k` as `⌘ K` or `Ctrl K`. */
export function useFormatHotkey() {
  const platform = usePlatform()
  return (hotkey: string, options?: HotkeyFormatOptions) => formatHotkey(hotkey, { platform: platform(), ...options })
}

export interface UseHotkeysCommand extends Omit<CommandDefinition, "id"> {
  /** Names the command, so other code can reach it on the store. Generated when you leave it out. */
  id?: string | undefined
}

export interface UseHotkeysProps {
  /** The commands to register while the component is mounted. */
  commands: UseHotkeysCommand[]
  /** The store to register on. Defaults to the shared one. */
  store?: HotkeyStore | undefined
}

/** Registers keyboard shortcuts while the component is mounted. Pass a function when the commands change. */
export function useHotkeys(props: MaybeAccessor<UseHotkeysProps>) {
  const own = () => (typeof props === "function" ? props() : props)
  const store = useHotkeyStore(own().store)
  const platform = usePlatform()
  const instanceId = createUniqueId()
  const registered = new Map<string, unknown>()
  let latest = new Map<string, UseHotkeysCommand>()

  createEffect(
    () => ({ commands: own().commands, platform: platform() }),
    ({ commands, platform }) => {
      latest = new Map(commands.map((command, index) => [command.id ?? `${instanceId}:${index}`, command]))

      for (const id of registered.keys()) {
        if (latest.has(id)) continue
        store.unregister(id)
        registered.delete(id)
      }

      for (const [id, command] of latest) {
        const { action: _action, enabled: _enabled, ...definition } = command
        const next = { ...definition, hotkey: normalizeHotkey(command.hotkey, platform) }
        const previous = registered.get(id)
        if (previous && isEqual(previous, next)) continue
        if (previous) store.unregister(id)
        store.register({
          ...command,
          id,
          action: (event) => latest.get(id)?.action(event),
          enabled: () => {
            const enabled = latest.get(id)?.enabled ?? true
            return typeof enabled === "function" ? enabled() : enabled
          },
        })
        registered.set(id, next)
      }
    },
  )

  onSettled(() => () => {
    for (const id of registered.keys()) store.unregister(id)
    registered.clear()
  })
}
