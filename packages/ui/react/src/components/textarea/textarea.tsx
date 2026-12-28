"use client"

import { FieldTextarea } from "../field/field-control"
import type { ComponentProps } from "react"
import { styled } from "@isbatak/panda-ds/jsx"
import { textarea } from "@isbatak/panda-ds/recipes"

export const Textarea = styled(FieldTextarea, textarea)
export type TextareaProps = ComponentProps<typeof Textarea>
