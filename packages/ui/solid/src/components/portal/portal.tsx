import { type ComponentProps, Portal as SolidPortal } from "@solidjs/web"
import { children, omit, Show } from "solid-js"

export type PortalProps = ComponentProps<typeof SolidPortal>

export function Portal(props: PortalProps) {
  const rest = omit(props, "children")
  const resolved = children(() => props.children)
  return (
    <Show when={resolved.toArray().some((node) => node != null)}>
      <SolidPortal {...rest}>{resolved()}</SolidPortal>
    </Show>
  )
}
