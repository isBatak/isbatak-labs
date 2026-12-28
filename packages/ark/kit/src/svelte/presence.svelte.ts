import * as machine from "@zag-js/presence"
import { normalizeProps, useMachine } from "@zag-js/svelte"
import { getContext, setContext } from "svelte"
import type { MaybeGetter } from "./types.js"
import { access } from "./props.js"

export interface UsePresenceProps extends machine.Props {
  /** Mount on the first open. */
  lazyMount?: boolean | undefined
  /** Unmount once the exit animation ends. */
  unmountOnExit?: boolean | undefined
  /** Skip the enter animation of content that is open on the first render. */
  skipAnimationOnMount?: boolean | undefined
}

export function usePresence(props: MaybeGetter<UsePresenceProps> = {}) {
  const own = $derived(access(props))
  const service = useMachine(machine.machine, () => {
    const { lazyMount: _lazy, unmountOnExit: _unmount, skipAnimationOnMount: _skip, ...rest } = own
    return rest
  })
  const api = $derived(machine.connect(service, normalizeProps))
  const unmounted = $derived.by(
    createUnmounted(
      () => api.present,
      () => own,
    ),
  )
  let node: HTMLElement | null = null
  return {
    ref: (element: HTMLElement | null) => {
      if (element === node) return
      node = element
      if (element) api.setNode(element)
    },
    get present() {
      return api.present
    },
    get unmounted() {
      return unmounted
    },
    get presenceProps() {
      return {
        "data-state": api.skip && own.skipAnimationOnMount ? undefined : own.present ? "open" : "closed",
        hidden: !api.present,
      }
    },
  }
}

export type UsePresenceReturn = ReturnType<typeof usePresence>

/** Whether a part that shows while `visible` is out of the document. Remembers that it once showed. */
export function createUnmounted(
  visible: () => boolean,
  props: () => Pick<UsePresenceProps, "lazyMount" | "unmountOnExit">,
) {
  let shown = false
  return () => {
    const { lazyMount, unmountOnExit } = props()
    if (visible()) shown = true
    else return Boolean(shown ? unmountOnExit : lazyMount)
    return false
  }
}

const PresenceKey = Symbol("ark-kit presence")

/** Shares a presence with the components inside. Call it while a component initialises. */
export const providePresence = (presence: UsePresenceReturn) => setContext(PresenceKey, presence)

/** The presence of the nearest parts that have one, such as for content that waits for its dialog to open. */
export const usePresenceContext = () => getContext<UsePresenceReturn | undefined>(PresenceKey)
