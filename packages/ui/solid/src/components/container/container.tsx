import { ark } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { container } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"

export const Container = styled(ark.div, container)
export type ContainerProps = ComponentProps<typeof Container>
