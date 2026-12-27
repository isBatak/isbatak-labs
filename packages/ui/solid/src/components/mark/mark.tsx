import { ark } from "@isbatak/ark-kit/solid"
import { mark } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"

export const Mark = styled(ark.mark, mark)
export type MarkProps = ComponentProps<typeof Mark>
