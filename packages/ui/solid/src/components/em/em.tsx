import { ark } from "@isbatak/ark-kit/solid"
import { em } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"

export const Em = styled(ark.em, em)
export type EmProps = ComponentProps<typeof Em>
