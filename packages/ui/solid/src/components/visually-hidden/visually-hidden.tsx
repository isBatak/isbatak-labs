import { ark } from "@isbatak/ark-kit/solid"
import { visuallyHidden } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"

export const VisuallyHidden = styled(ark.span, { base: visuallyHidden.raw() })
export type VisuallyHiddenProps = ComponentProps<typeof VisuallyHidden>
