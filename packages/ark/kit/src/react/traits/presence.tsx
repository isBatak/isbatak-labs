import { Activity, useRef } from "react"
import { defineTrait, type PartPatch } from "../define-trait"
import { PresenceProvider, usePresence, type UsePresenceProps, type UsePresenceReturn } from "../presence"
import type { AnyRecord } from "../types"

const keys = [
  "hideMode",
  "immediate",
  "lazyMount",
  "onEnterComplete",
  "onExitComplete",
  "present",
  "skipAnimationOnMount",
  "unmountOnExit",
] as const satisfies readonly (keyof UsePresenceProps)[]

function patchOf(presence: UsePresenceReturn): PartPatch {
  return {
    unmount: presence.unmounted,
    props: presence.getPresenceProps(),
    ref: presence.ref,
    wrap:
      presence.hideMode === "activity"
        ? (element) => <Activity mode={presence.present ? "visible" : "hidden"}>{element}</Activity>
        : undefined,
  }
}

function withDefaults(defaults: UsePresenceProps, props: UsePresenceProps) {
  const merged: AnyRecord = { ...defaults }
  for (const [key, value] of Object.entries(props)) if (value !== undefined) merged[key] = value
  return merged as UsePresenceProps
}

export interface PresenceOptions {
  /** The parts that animate in and out, each for as long as its own animation. The first one decides for `gate`. */
  parts: string | readonly [string, ...string[]]
  /** Parts that only unmount with the first one, such as a `positioner` around the `content`. */
  gate?: readonly string[] | undefined
  /** Parts whose `aria-controls` points at the first one, left out while it is not mounted. */
  controls?: readonly string[] | undefined
  /** Reads whether it is open from the api. Defaults to `api.open`. */
  present?: ((api: AnyRecord) => boolean) | undefined
}

/**
 * Mounts, animates and unmounts parts. `Root` takes `lazyMount`, `unmountOnExit`, `present` and the other
 * `usePresence` props. `onEnterComplete` and `onExitComplete` follow the first part, which `usePresenceContext` reads.
 */
export function presence(options: PresenceOptions) {
  const parts = typeof options.parts === "string" ? [options.parts] : options.parts
  const isPresent = options.present ?? ((api: AnyRecord) => Boolean(api.open))
  return defineTrait<UsePresenceProps, UsePresenceReturn[]>({
    name: "presence",
    props: keys,
    useScope: ({ api, props }) => {
      const own = withDefaults({ present: isPresent(api) }, props)
      const quiet = { ...own, onEnterComplete: undefined, onExitComplete: undefined }
      return parts.map((_, index) => usePresence(index === 0 ? own : quiet))
    },
    provide: (children, { state }) => <PresenceProvider value={state[0]}>{children}</PresenceProvider>,
    part: (part, { state }) => {
      const main = state?.[0]
      if (!main) return undefined
      if (options.gate?.includes(part)) return { unmount: main.unmounted }
      if (options.controls?.includes(part)) return main.unmounted ? { props: { "aria-controls": null } } : undefined
      const own = state[parts.indexOf(part)]
      return own && patchOf(own)
    },
  })
}

export interface EachPresenceOptions extends Pick<UsePresenceProps, "immediate" | "skipAnimationOnMount"> {
  /** The part that repeats, such as the `content` of each tab, or several that open and close by themselves. */
  part: string | readonly string[]
  /** Reads whether this one is open from the api and the part's own props. */
  present: (api: AnyRecord, props: AnyRecord) => boolean
}

/** `presence` for a part that repeats: every one mounts, animates and unmounts by itself. */
export function eachPresence({ part: names, present, ...defaults }: EachPresenceOptions) {
  return defineTrait<UsePresenceProps, UsePresenceProps>({
    name: "eachPresence",
    props: keys,
    useScope: ({ props }) => props,
    part: (part, { api, props, state }) =>
      names === part || (typeof names === "object" && names.includes(part))
        ? patchOf(usePresence(withDefaults({ ...defaults, present: present(api, props) }, state ?? {})))
        : undefined,
  })
}

export interface MountOptions {
  part: string
  /** Reads whether it still shows from the api, so it stays mounted while the machine animates it out. */
  visible: (api: AnyRecord) => boolean
}

export type MountProps = Pick<UsePresenceProps, "hideMode" | "lazyMount" | "unmountOnExit">

export const mountKeys = ["hideMode", "lazyMount", "unmountOnExit"] as const satisfies readonly (keyof MountProps)[]

export function useMountPatch(visible: boolean, { hideMode, lazyMount, unmountOnExit }: MountProps): PartPatch {
  const wasVisible = useRef(false)
  if (visible) wasVisible.current = true
  const activity = hideMode === "activity"
  return {
    unmount: !visible && Boolean(wasVisible.current ? unmountOnExit : lazyMount),
    props: activity ? { hidden: false } : undefined,
    wrap: activity ? (element) => <Activity mode={visible ? "visible" : "hidden"}>{element}</Activity> : undefined,
  }
}

/** `lazyMount` and `unmountOnExit` for a machine that animates its own part, such as `@zag-js/collapsible`. */
export function mount({ part: name, visible }: MountOptions) {
  return defineTrait<MountProps, PartPatch>({
    name: "mount",
    props: mountKeys,
    useScope: ({ api, props }) => useMountPatch(visible(api), props),
    part: (part, { state }) => (part === name ? state : undefined),
  })
}
