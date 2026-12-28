import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createMemo, omit } from "solid-js"
import { type BleedProperties, bleed } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledBleed = styled(ark.div)

export interface BleedProps extends Omit<ComponentProps<typeof StyledBleed>, keyof BleedProperties>, BleedProperties {}

export function Bleed(props: BleedProps) {
  const patternProps = pick(props, bleed.propKeys)
  const rest = omit(props, ...bleed.propKeys)
  const styles = createMemo(() => bleed.raw(patternProps))
  return <StyledBleed {...(styles() as ComponentProps<typeof StyledBleed>)} {...rest} />
}
