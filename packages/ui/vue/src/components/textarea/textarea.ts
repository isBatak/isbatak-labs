import { textarea } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/vue-ui/jsx"
import type { ComponentProps } from "vue-component-type-helpers"
import { FieldTextarea } from "../field/field-control"

export const Textarea = styled(FieldTextarea, textarea)
export type TextareaProps = ComponentProps<typeof Textarea>
