import { ark, type HTMLArkProps, usePresence, type UsePresenceProps } from "@isbatak/ark-kit/solid"
import { omit, Show, untrack } from "solid-js"

import { pick } from "../../pick"

export interface PresenceProps extends HTMLArkProps<"div">, UsePresenceProps {}

const presenceKeys = [
  "immediate",
  "lazyMount",
  "onEnterComplete",
  "onExitComplete",
  "present",
  "skipAnimationOnMount",
  "unmountOnExit",
] as const satisfies readonly (keyof UsePresenceProps)[]

export function Presence(props: PresenceProps) {
  const rest = omit(props, ...presenceKeys)
  const presence = usePresence(() => ({ ...pick(props, presenceKeys) }))
  return (
    <Show when={!presence.unmounted()}>
      <ark.div {...presence.getPresenceProps()} {...rest} ref={[presence.ref, untrack(() => props.ref)]} />
    </Show>
  )
}
