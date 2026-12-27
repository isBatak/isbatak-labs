import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createMemo, omit } from "solid-js"
import { type AbsoluteCenterProperties, absoluteCenter } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledAbsoluteCenter = styled(ark.div)

export interface AbsoluteCenterProps
  extends Omit<ComponentProps<typeof StyledAbsoluteCenter>, keyof AbsoluteCenterProperties>, AbsoluteCenterProperties {}

export function AbsoluteCenter(props: AbsoluteCenterProps) {
  const patternProps = pick(props, absoluteCenter.propKeys)
  const rest = omit(props, ...absoluteCenter.propKeys)
  const styles = createMemo(() => absoluteCenter.raw(patternProps))
  return <StyledAbsoluteCenter {...(styles() as ComponentProps<typeof StyledAbsoluteCenter>)} {...rest} />
}
