import { ark } from "@isbatak/ark-kit/solid"
import { skipNavLink } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"
import { omit } from "solid-js"

const skipNavContentId = "skip-nav"

const StyledSkipNavLink = styled(ark.a, skipNavLink)

export interface SkipNavLinkProps extends Omit<ComponentProps<typeof StyledSkipNavLink>, "id" | "href"> {
  /**
   * The id of the `SkipNavContent` the link jumps to.
   * @default "skip-nav"
   */
  id?: string | undefined
}

export function SkipNavLink(props: SkipNavLinkProps) {
  const rest = omit(props, "id")
  return <StyledSkipNavLink {...rest} href={`#${props.id ?? skipNavContentId}`} />
}

export const SkipNavContent = styled(
  ark.div,
  { base: { outline: "[0]" } },
  { defaultProps: { id: skipNavContentId, tabindex: -1 } },
)
export type SkipNavContentProps = ComponentProps<typeof SkipNavContent>
