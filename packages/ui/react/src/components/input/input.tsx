"use client"

import { FieldInput } from "../field/field-control"
import type { ComponentProps } from "react"
import { styled } from "@isbatak/panda-ds/jsx"
import { input } from "@isbatak/panda-ds/recipes"

export const Input = styled(FieldInput, input)
export type InputProps = ComponentProps<typeof Input>
