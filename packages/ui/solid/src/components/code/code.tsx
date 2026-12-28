import { ark } from "@isbatak/ark-kit/solid"
import { code } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"

export const Code = styled(ark.code, code)
export type CodeProps = ComponentProps<typeof Code>
