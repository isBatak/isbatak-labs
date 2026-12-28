import * as machine from "@zag-js/presence"
import { useMachine } from "@zag-js/vue"
import { computed, inject, type InjectionKey, type MaybeRefOrGetter, provide, toValue } from "vue"
import { normalizeProps } from "./normalize-props"

export interface UsePresenceProps extends machine.Props {
  /** Mount on the first open. */
  lazyMount?: boolean | undefined
  /** Unmount once the exit animation ends. */
  unmountOnExit?: boolean | undefined
  /** Skip the enter animation of content that is open on the first render. */
  skipAnimationOnMount?: boolean | undefined
}

export function usePresence(props: MaybeRefOrGetter<UsePresenceProps> = {}) {
  const own = computed(() => toValue(props))
  const service = useMachine(
    machine.machine,
    computed(() => {
      const { lazyMount: _lazy, unmountOnExit: _unmount, skipAnimationOnMount: _skip, ...rest } = own.value
      return rest
    }),
  )
  const api = computed(() => machine.connect(service, normalizeProps))
  const present = computed(() => api.value.present)
  const wasPresent = computed<boolean>((previous) => previous || present.value)
  let node: HTMLElement | null = null
  return {
    ref: (element: HTMLElement | null) => {
      if (element === node) return
      node = element
      if (element) api.value.setNode(element)
    },
    present,
    unmounted: computed(() => {
      const mounted = wasPresent.value
      return !present.value && Boolean(mounted ? own.value.unmountOnExit : own.value.lazyMount)
    }),
    presenceProps: computed(() => ({
      "data-state":
        api.value.skip && own.value.skipAnimationOnMount ? undefined : own.value.present ? "open" : "closed",
      hidden: !present.value,
    })),
  }
}

export type UsePresenceReturn = ReturnType<typeof usePresence>

const PresenceKey: InjectionKey<UsePresenceReturn> = Symbol("ark-kit presence")

/** Shares a presence with the components inside. Call it in `setup`. */
export const providePresence = (presence: UsePresenceReturn) => provide(PresenceKey, presence)

/** The presence of the nearest parts that have one, such as for content that waits for its dialog to open. */
export const usePresenceContext = () => inject(PresenceKey, undefined)
