import { type MaybeGetter, useEnvironmentContext } from "@isbatak/ark-kit/svelte"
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
import { onMount, untrack } from "svelte"

const sharedStore = createHotkeyStore()
const initialized = new WeakSet<HotkeyStore>()

/**
 * The store that `useHotkeys` registers on: the one you pass, or one shared by the whole page. Create your own outside
 * the component with `createHotkeyStore`.
 */
export function useHotkeyStore(store: HotkeyStore = sharedStore): HotkeyStore {
  const getRootNode = useEnvironmentContext()
  onMount(() => {
    if (initialized.has(store)) return
    initialized.add(store)
    store.init({ target: (getRootNode?.() ?? document) as Document | ShadowRoot })
  })
  return store
}

function usePlatform() {
  let platform = $state<Platform>("windows")
  onMount(() => {
    platform = getPlatform()
  })
  return {
    get current() {
      return platform
    },
  }
}

/** Formats a hotkey for the visitor's platform, such as `mod+k` as `⌘ K` or `Ctrl K`. */
export function useFormatHotkey() {
  const platform = usePlatform()
  return (hotkey: string, options?: HotkeyFormatOptions) =>
    formatHotkey(hotkey, { platform: platform.current, ...options })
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

let instances = 0

/** Registers keyboard shortcuts while the component is mounted. Pass a function when the commands change. */
export function useHotkeys(props: MaybeGetter<UseHotkeysProps>) {
  const own = $derived(typeof props === "function" ? props() : props)
  const store = useHotkeyStore(untrack(() => own.store))
  const platform = usePlatform()
  const instanceId = `hotkeys-${instances++}`
  const registered = new Map<string, unknown>()
  let latest = new Map<string, UseHotkeysCommand>()

  const register = ({ commands, platform }: { commands: UseHotkeysCommand[]; platform: Platform }) => {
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
  }

  $effect(() => {
    const next = { commands: own.commands, platform: platform.current }
    untrack(() => register(next))
  })

  onMount(() => () => {
    for (const id of registered.keys()) store.unregister(id)
    registered.clear()
  })
}
