import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createMemo, omit } from "solid-js"
import { type CenterProperties, center } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledCenter = styled(ark.div)

export interface CenterProps
  extends Omit<ComponentProps<typeof StyledCenter>, keyof CenterProperties>, CenterProperties {}

export function Center(props: CenterProps) {
  const patternProps = pick(props, center.propKeys)
  const rest = omit(props, ...center.propKeys)
  const styles = createMemo(() => center.raw(patternProps))
  return <StyledCenter {...(styles() as ComponentProps<typeof StyledCenter>)} {...rest} />
}
