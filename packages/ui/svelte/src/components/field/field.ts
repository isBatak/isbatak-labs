import type { ComponentProps } from "svelte"
import { Field } from "./field-parts"

export const FieldContext = Field.Context
export type FieldContextProps = ComponentProps<typeof Field.Context>

export const useField = Field.useMachine
export const useFieldContext = Field.useContext
export type UseFieldProps = Exclude<Parameters<typeof useField>[0], () => unknown>
export type UseFieldReturn = ReturnType<typeof useField>
