import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createMemo, omit } from "solid-js"
import { type StickyProperties, sticky } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledSticky = styled(ark.div)

export interface StickyProps
  extends Omit<ComponentProps<typeof StyledSticky>, keyof StickyProperties>, StickyProperties {}

export function Sticky(props: StickyProps) {
  const patternProps = pick(props, sticky.propKeys)
  const rest = omit(props, ...sticky.propKeys)
  const styles = createMemo(() => sticky.raw(patternProps))
  return <StyledSticky {...(styles() as ComponentProps<typeof StyledSticky>)} {...rest} />
}
