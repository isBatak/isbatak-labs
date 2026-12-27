import { ark } from "@isbatak/ark-kit/vue"
import { visuallyHidden } from "@isbatak/panda-ds/patterns"
import { styled } from "@isbatak/vue-ui/jsx"
import type { ComponentProps } from "vue-component-type-helpers"

import type { SystemStyleObject } from "../../../styled-system/types"

export const VisuallyHidden = styled(ark.span, { base: visuallyHidden.raw() as SystemStyleObject })
export type VisuallyHiddenProps = ComponentProps<typeof VisuallyHidden>
