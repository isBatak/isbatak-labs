import { FieldInput } from "../field/field-control"
import { input } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"

export const Input = styled(FieldInput, input)
export type InputProps = ComponentProps<typeof Input>
