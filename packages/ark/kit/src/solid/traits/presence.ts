import type { JSX } from "@solidjs/web"
import { type Accessor, createComponent, createMemo } from "solid-js"
import type { AnyRecord } from "../../core/types"
import { defineTrait, type PartPatch } from "../define-trait"
import { PresenceProvider, usePresence, type UsePresenceProps, type UsePresenceReturn } from "../presence"

const keys = [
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
    ref: presence.ref,
    get unmount() {
      return presence.unmounted()
    },
    get props() {
      return presence.getPresenceProps()
    },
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
      const own = () => withDefaults({ present: isPresent(api()) }, props)
      const quiet = () => ({ ...own(), onEnterComplete: undefined, onExitComplete: undefined })
      return parts.map((_, index) => usePresence(index === 0 ? own : quiet))
    },
    provide: (children, { state }) =>
      createComponent(PresenceProvider, {
        value: state[0]!,
        get children() {
          return children()
        },
      }) as JSX.Element,
    part: (part, { state }) => {
      const main = state?.[0]
      if (!main) return undefined
      if (options.gate?.includes(part)) {
        return {
          get unmount() {
            return main.unmounted()
          },
        }
      }
      if (options.controls?.includes(part)) return withoutControls(main.unmounted)
      const own = state[parts.indexOf(part)]
      return own && patchOf(own)
    },
  })
}

/** Leaves `aria-controls` out while the part it points at is not mounted. */
export function withoutControls(unmounted: Accessor<boolean>): PartPatch {
  return {
    get props() {
      return unmounted() ? { "aria-controls": null } : undefined
    },
  }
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
        ? patchOf(usePresence(() => withDefaults({ ...defaults, present: present(api(), props()) }, state ?? {})))
        : undefined,
  })
}

export interface MountOptions {
  part: string
  /** Reads whether it still shows from the api, so it stays mounted while the machine animates it out. */
  visible: (api: AnyRecord) => boolean
}

export type MountProps = Pick<UsePresenceProps, "lazyMount" | "unmountOnExit">

export const mountKeys = ["lazyMount", "unmountOnExit"] as const satisfies readonly (keyof MountProps)[]

/** Whether a part that shows while `visible` is out of the document. */
export function useUnmounted(visible: Accessor<boolean>, props: MountProps) {
  const wasVisible = createMemo<boolean>((previous) => previous || visible())
  return createMemo(() => !visible() && Boolean(wasVisible() ? props.unmountOnExit : props.lazyMount))
}

/** `lazyMount` and `unmountOnExit` for a machine that animates its own part, such as `@zag-js/collapsible`. */
export function mount({ part: name, visible }: MountOptions) {
  return defineTrait<MountProps, Accessor<boolean>>({
    name: "mount",
    props: mountKeys,
    useScope: ({ api, props }) => useUnmounted(() => visible(api()), props),
    part: (part, { state }) =>
      part === name && state
        ? {
            get unmount() {
              return state()
            },
          }
        : undefined,
  })
}
