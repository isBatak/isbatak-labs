import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createMemo, omit } from "solid-js"
import { type FloatProperties, float } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledFloat = styled(ark.div)

export interface FloatProps extends Omit<ComponentProps<typeof StyledFloat>, keyof FloatProperties>, FloatProperties {}

export function Float(props: FloatProps) {
  const patternProps = pick(props, float.propKeys)
  const rest = omit(props, ...float.propKeys)
  const styles = createMemo(() => float.raw(patternProps))
  return <StyledFloat {...(styles() as ComponentProps<typeof StyledFloat>)} {...rest} />
}
