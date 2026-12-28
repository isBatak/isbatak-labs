"use client"

import { useComposedRefs, usePresence, type UsePresenceProps } from "@isbatak/ark-kit/react"
import { ark, type HTMLArkProps } from "@isbatak/ark-kit/react/factory"
import type { Ref } from "react"

export interface PresenceProps extends HTMLArkProps<"div">, UsePresenceProps {
  ref?: Ref<HTMLDivElement> | undefined
}

export function Presence({
  hideMode,
  immediate,
  lazyMount,
  onEnterComplete,
  onExitComplete,
  present,
  skipAnimationOnMount,
  unmountOnExit,
  ref,
  ...props
}: PresenceProps) {
  const presence = usePresence({
    hideMode,
    immediate,
    lazyMount,
    onEnterComplete,
    onExitComplete,
    present,
    skipAnimationOnMount,
    unmountOnExit,
  })
  const composedRef = useComposedRefs(presence.ref, ref)
  if (presence.unmounted) return null
  return <ark.div {...presence.getPresenceProps()} {...props} ref={composedRef} />
}
