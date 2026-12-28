import { ark } from "@isbatak/ark-kit/vue"
import { styled } from "@isbatak/vue-ui/jsx"
import type { ComponentProps } from "vue-component-type-helpers"

export const Box = styled(ark.div)
export type BoxProps = ComponentProps<typeof Box>
