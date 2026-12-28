import { ark } from "@isbatak/ark-kit/solid"
import { heading } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"

export const Heading = styled(ark.h2, heading)
export type HeadingProps = ComponentProps<typeof Heading>
