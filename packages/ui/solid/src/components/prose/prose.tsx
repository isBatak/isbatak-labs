import { ark } from "@isbatak/ark-kit/solid"
import { prose } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"

export const Prose = styled(ark.div, prose)
export type ProseProps = ComponentProps<typeof Prose>
