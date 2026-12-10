import { PresenceProvider, type UsePresenceProps, type UsePresenceReturn, usePresence } from "@ark-ui/react/presence"
import { mergeProps } from "@zag-js/react"
import { Activity } from "react"
import { defineTrait } from "../define-trait"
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

export interface PresenceOptions {
  /** The parts that animate in and out: they get `data-state`, `hidden` and the presence ref. */
  parts: string | readonly string[]
  /** Parts that only unmount with them, such as a `positioner` around the `content`. */
  gate?: readonly string[] | undefined
  /** Reads whether it is open from the api. Defaults to `api.open`. */
  present?: ((api: AnyRecord) => boolean) | undefined
}

/**
 * Mounts, animates and unmounts parts with Ark's presence. `Root` takes `lazyMount`, `unmountOnExit`, `present` and the
 * other `usePresence` props, and shares the presence through Ark's `PresenceProvider` as well.
 */
export function presence(options: PresenceOptions) {
  const parts: readonly string[] = typeof options.parts === "string" ? [options.parts] : options.parts
  const gate = options.gate ?? []
  const isPresent = options.present ?? ((api: AnyRecord) => Boolean(api.open))
  return defineTrait<UsePresenceProps, UsePresenceReturn>({
    name: "presence",
    props: keys,
    useScope: ({ api, props }) => usePresence(mergeProps({ present: isPresent(api) }, props)),
    provide: (children, { state }) => <PresenceProvider value={state}>{children}</PresenceProvider>,
    part: (part, { state }) => {
      if (!state) return undefined
      if (gate.includes(part)) return { unmount: state.unmounted }
      if (!parts.includes(part)) return undefined
      return {
        unmount: state.unmounted,
        props: state.getPresenceProps(),
        ref: state.ref,
        wrap:
          state.hideMode === "activity"
            ? (element) => <Activity mode={state.present ? "visible" : "hidden"}>{element}</Activity>
            : undefined,
      }
    },
  })
}
