import { ark } from "@isbatak/ark-kit/solid"
import { strong } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"

export const Strong = styled(ark.strong, strong)
export type StrongProps = ComponentProps<typeof Strong>
