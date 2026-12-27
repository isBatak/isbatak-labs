import { FieldTextarea } from "../field/field-control"
import { textarea } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"

export const Textarea = styled(FieldTextarea, textarea)
export type TextareaProps = ComponentProps<typeof Textarea>
