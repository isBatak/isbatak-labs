import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createMemo, omit } from "solid-js"
import { type SpacerProperties, spacer } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledSpacer = styled(ark.div)

export interface SpacerProps
  extends Omit<ComponentProps<typeof StyledSpacer>, keyof SpacerProperties>, SpacerProperties {}

export function Spacer(props: SpacerProps) {
  const patternProps = pick(props, spacer.propKeys)
  const rest = omit(props, ...spacer.propKeys)
  const styles = createMemo(() => spacer.raw(patternProps))
  return <StyledSpacer {...(styles() as ComponentProps<typeof StyledSpacer>)} {...rest} />
}
