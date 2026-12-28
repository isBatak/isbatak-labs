import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createMemo, omit } from "solid-js"
import { type FlexProperties, flex } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledFlex = styled(ark.div)

export interface FlexProps extends Omit<ComponentProps<typeof StyledFlex>, keyof FlexProperties>, FlexProperties {}

export function Flex(props: FlexProps) {
  const patternProps = pick(props, flex.propKeys)
  const rest = omit(props, ...flex.propKeys)
  const styles = createMemo(() => flex.raw(patternProps))
  return <StyledFlex {...(styles() as ComponentProps<typeof StyledFlex>)} {...rest} />
}
