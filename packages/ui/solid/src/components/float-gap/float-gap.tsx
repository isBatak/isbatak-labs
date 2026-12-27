import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createMemo, omit } from "solid-js"
import { type FloatGapProperties, floatGap } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledFloatGap = styled(ark.span)

export interface FloatGapProps
  extends Omit<ComponentProps<typeof StyledFloatGap>, keyof FloatGapProperties>, FloatGapProperties {}

export function FloatGap(props: FloatGapProps) {
  const patternProps = pick(props, floatGap.propKeys)
  const rest = omit(props, ...floatGap.propKeys)
  const styles = createMemo(() => floatGap.raw(patternProps))
  return <StyledFloatGap {...(styles() as ComponentProps<typeof StyledFloatGap>)} {...rest} />
}
