import { ark } from "@isbatak/ark-kit/solid"
import { link } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"

export const Link = styled(ark.a, link)
export type LinkProps = ComponentProps<typeof Link>
