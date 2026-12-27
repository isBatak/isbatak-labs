import { computed, type ComputedRef } from "vue"
import type { AnyRecord } from "../../core/types"
import { defineTrait, type PartPatch } from "../define-trait"
import { providePresence, usePresence, type UsePresenceProps, type UsePresenceReturn } from "../presence"
import { pick } from "../props"

const keys = [
  "immediate",
  "lazyMount",
  "onEnterComplete",
  "onExitComplete",
  "present",
  "skipAnimationOnMount",
  "unmountOnExit",
] as const satisfies readonly (keyof UsePresenceProps)[]

const patchOf = (presence: UsePresenceReturn) => (): PartPatch => ({
  ref: presence.ref,
  unmount: presence.unmounted.value,
  props: presence.presenceProps.value,
})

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
      const own = () => ({ present: isPresent(api.value), ...pick(props, keys) })
      const quiet = () => ({ ...own(), onEnterComplete: undefined, onExitComplete: undefined })
      const all = parts.map((_, index) => usePresence(index === 0 ? own : quiet))
      providePresence(all[0]!)
      return all
    },
    part: (part, { state }) => {
      const main = state?.[0]
      if (!main) return undefined
      if (options.gate?.includes(part)) return () => ({ unmount: main.unmounted.value })
      if (options.controls?.includes(part)) return withoutControls(main.unmounted)
      const own = state[parts.indexOf(part)]
      return own && patchOf(own)
    },
  })
}

/** Leaves `aria-controls` out while the part it points at is not mounted. */
export const withoutControls = (unmounted: ComputedRef<boolean>) => (): PartPatch | undefined =>
  unmounted.value ? { props: { "aria-controls": null } } : undefined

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
        ? patchOf(
            usePresence(() => ({ ...defaults, present: present(api.value, props.value), ...pick(state ?? {}, keys) })),
          )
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
export function useUnmounted(visible: () => boolean, props: MountProps) {
  const wasVisible = computed<boolean>((previous) => previous || visible())
  return computed(() => {
    const mounted = wasVisible.value
    return !visible() && Boolean(mounted ? props.unmountOnExit : props.lazyMount)
  })
}

/** `lazyMount` and `unmountOnExit` for a machine that animates its own part, such as `@zag-js/collapsible`. */
export function mount({ part: name, visible }: MountOptions) {
  return defineTrait<MountProps, ComputedRef<boolean>>({
    name: "mount",
    props: mountKeys,
    useScope: ({ api, props }) => useUnmounted(() => visible(api.value), props),
    part: (part, { state }) => (part === name && state ? () => ({ unmount: state.value }) : undefined),
  })
}
