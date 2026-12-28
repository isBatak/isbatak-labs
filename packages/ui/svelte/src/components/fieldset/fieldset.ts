import type { ComponentProps } from "svelte"
import { Fieldset } from "./fieldset-parts"

export const FieldsetContext = Fieldset.Context
export type FieldsetContextProps = ComponentProps<typeof Fieldset.Context>

export const useFieldset = Fieldset.useMachine
export const useFieldsetContext = Fieldset.useContext
export type UseFieldsetProps = Exclude<Parameters<typeof useFieldset>[0], () => unknown>
export type UseFieldsetReturn = ReturnType<typeof useFieldset>
