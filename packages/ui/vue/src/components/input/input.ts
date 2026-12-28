import { input } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/vue-ui/jsx"
import type { ComponentProps } from "vue-component-type-helpers"
import { FieldInput } from "../field/field-control"

export const Input = styled(FieldInput, input)
export type InputProps = ComponentProps<typeof Input>
