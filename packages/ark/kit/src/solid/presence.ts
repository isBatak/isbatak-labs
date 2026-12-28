import * as machine from "@zag-js/presence"
import { useMachine } from "@zag-js/solid"
import { createContext, createEffect, createMemo, createSignal, useContext } from "solid-js"
import { access, type MaybeAccessor } from "./props"
import { normalizeProps } from "./normalize-props"

export interface UsePresenceProps extends machine.Props {
  /** Mount on the first open. */
  lazyMount?: boolean | undefined
  /** Unmount once the exit animation ends. */
  unmountOnExit?: boolean | undefined
  /** Skip the enter animation of content that is open on the first render. */
  skipAnimationOnMount?: boolean | undefined
}

export function usePresence(props: MaybeAccessor<UsePresenceProps> = {}) {
  const own = createMemo(() => access(props))
  const service = useMachine(machine.machine, () => {
    const { lazyMount: _lazy, unmountOnExit: _unmount, skipAnimationOnMount: _skip, ...rest } = own()
    return rest
  })
  const api = createMemo(() => machine.connect(service, normalizeProps))
  const [node, setNode] = createSignal<HTMLElement | null>(null, { ownedWrite: true })
  // The machine drops events until it has started, a microtask after the element settles.
  createEffect(node, (element) => {
    if (element) queueMicrotask(() => api().setNode(element))
  })
  const present = createMemo(() => api().present)
  const wasPresent = createMemo<boolean>((previous) => previous || present())
  return {
    ref: (element: HTMLElement) => void setNode(element),
    present,
    unmounted: createMemo(() => !present() && Boolean(wasPresent() ? own().unmountOnExit : own().lazyMount)),
    getPresenceProps: () => ({
      "data-state": api().skip && own().skipAnimationOnMount ? undefined : own().present ? "open" : "closed",
      hidden: !present(),
    }),
  }
}

export type UsePresenceReturn = ReturnType<typeof usePresence>

const PresenceContext = createContext<UsePresenceReturn | null>(null)

export const PresenceProvider = PresenceContext

/** The presence of the nearest parts that have one, such as for content that waits for its dialog to open. */
export const usePresenceContext = () => useContext(PresenceContext) ?? undefined
