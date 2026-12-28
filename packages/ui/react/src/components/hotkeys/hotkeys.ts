"use client"

import { useEnvironmentContext } from "@isbatak/ark-kit/react"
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
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useSyncExternalStore } from "react"

const sharedStore = createHotkeyStore()
const initialized = new WeakSet<HotkeyStore>()

/**
 * The store that `useHotkeys` registers on: the one you pass, or one shared by the whole page. Create your own outside
 * the component with `createHotkeyStore`.
 */
export function useHotkeyStore(store: HotkeyStore = sharedStore): HotkeyStore {
  const getRootNode = useEnvironmentContext()
  useLayoutEffect(() => {
    if (initialized.has(store)) return
    initialized.add(store)
    store.init({ target: (getRootNode?.() ?? document) as Document | ShadowRoot })
  }, [store, getRootNode])
  return store
}

const subscribeToNothing = () => () => {}

function usePlatform(): Platform {
  return useSyncExternalStore(subscribeToNothing, getPlatform, () => "windows")
}

/** Formats a hotkey for the visitor's platform, such as `mod+k` as `⌘ K` or `Ctrl K`. */
export function useFormatHotkey() {
  const platform = usePlatform()
  return useCallback(
    (hotkey: string, options?: HotkeyFormatOptions) => formatHotkey(hotkey, { platform, ...options }),
    [platform],
  )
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

/** Registers keyboard shortcuts while the component is mounted. */
export function useHotkeys(props: UseHotkeysProps) {
  const store = useHotkeyStore(props.store)
  const platform = usePlatform()
  const instanceId = useId()
  const latest = useRef(new Map<string, UseHotkeysCommand>())
  const registered = useRef(new Map<string, unknown>())

  useEffect(() => {
    latest.current = new Map(props.commands.map((command, index) => [command.id ?? `${instanceId}:${index}`, command]))

    for (const id of registered.current.keys()) {
      if (latest.current.has(id)) continue
      store.unregister(id)
      registered.current.delete(id)
    }

    for (const [id, command] of latest.current) {
      const { action: _action, enabled: _enabled, ...definition } = command
      const next = { ...definition, hotkey: normalizeHotkey(command.hotkey, platform) }
      const previous = registered.current.get(id)
      if (previous && isEqual(previous, next)) continue
      if (previous) store.unregister(id)
      store.register({
        ...command,
        id,
        action: (event) => latest.current.get(id)?.action(event),
        enabled: () => {
          const enabled = latest.current.get(id)?.enabled ?? true
          return typeof enabled === "function" ? enabled() : enabled
        },
      })
      registered.current.set(id, next)
    }
  })

  useEffect(() => {
    const ids = registered.current
    return () => {
      for (const id of ids.keys()) store.unregister(id)
      ids.clear()
    }
  }, [store])
}
