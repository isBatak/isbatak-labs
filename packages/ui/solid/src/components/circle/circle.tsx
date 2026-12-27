import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createMemo, omit } from "solid-js"
import { type CircleProperties, circle } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledCircle = styled(ark.div)

export interface CircleProps
  extends Omit<ComponentProps<typeof StyledCircle>, keyof CircleProperties>, CircleProperties {}

export function Circle(props: CircleProps) {
  const patternProps = pick(props, circle.propKeys)
  const rest = omit(props, ...circle.propKeys)
  const styles = createMemo(() => circle.raw(patternProps))
  return <StyledCircle {...(styles() as ComponentProps<typeof StyledCircle>)} {...rest} />
}
