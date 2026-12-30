import * as machine from "@zag-js/presence"
import { normalizeProps, useMachine } from "@zag-js/react"
import { createContext, useCallback, useContext, useEffectEvent, useLayoutEffect, useRef } from "react"
import { supportedHideMode } from "./activity"

export interface UsePresenceProps extends machine.Props {
  /** Mount on the first open. */
  lazyMount?: boolean | undefined
  /** Unmount once the exit animation ends. */
  unmountOnExit?: boolean | undefined
  /** How mounted content hides: with the `hidden` attribute, or with React's `<Activity>` where React has it. */
  hideMode?: "display-none" | "activity" | undefined
  /** Skip the enter animation of content that is open on the first render. */
  skipAnimationOnMount?: boolean | undefined
}

export function usePresence({
  lazyMount,
  unmountOnExit,
  hideMode: requestedHideMode,
  skipAnimationOnMount,
  ...props
}: UsePresenceProps = {}) {
  const hideMode = supportedHideMode(requestedHideMode)
  const wasPresent = useRef(false)
  const service = useMachine(machine.machine, props)
  const api = machine.connect(service, normalizeProps)
  const node = useRef<HTMLElement | null>(null)
  const { send } = service
  const ref = useCallback(
    (element: HTMLElement | null) => {
      node.current = element
      if (element) send({ type: "NODE.SET", node: element })
    },
    [send],
  )
  const restore = useEffectEvent(() => {
    api.setNode(node.current)
    if (api.present && !props.present) api.unmount()
  })
  useLayoutEffect(() => {
    queueMicrotask(() => restore())
  }, [])
  if (api.present) wasPresent.current = true
  return {
    ref,
    present: api.present,
    unmounted: !api.present && Boolean(wasPresent.current ? unmountOnExit : lazyMount),
    hideMode,
    getPresenceProps: () => ({
      "data-state": api.skip && skipAnimationOnMount ? undefined : props.present ? "open" : "closed",
      hidden: hideMode === "display-none" && !api.present,
    }),
  }
}

export type UsePresenceReturn = ReturnType<typeof usePresence>

const PresenceContext = createContext<UsePresenceReturn | undefined>(undefined)

export const PresenceProvider = PresenceContext.Provider

/** The presence of the nearest parts that have one, such as for content that waits for its dialog to open. */
export const usePresenceContext = () => useContext(PresenceContext)
