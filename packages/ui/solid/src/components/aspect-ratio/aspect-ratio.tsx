import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createMemo, omit } from "solid-js"
import { type AspectRatioProperties, aspectRatio } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import { pick } from "../../pick"

const StyledAspectRatio = styled(ark.div)

export interface AspectRatioProps
  extends Omit<ComponentProps<typeof StyledAspectRatio>, keyof AspectRatioProperties>, AspectRatioProperties {}

export function AspectRatio(props: AspectRatioProps) {
  const patternProps = pick(props, aspectRatio.propKeys)
  const rest = omit(props, ...aspectRatio.propKeys)
  const styles = createMemo(() => aspectRatio.raw(patternProps))
  return <StyledAspectRatio {...(styles() as ComponentProps<typeof StyledAspectRatio>)} {...rest} />
}
