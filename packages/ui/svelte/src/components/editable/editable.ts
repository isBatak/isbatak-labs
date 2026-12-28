import type { ComponentProps } from "svelte"
import { Editable } from "./editable-parts.svelte"

export const EditableHiddenInput = Editable.HiddenInput
export type EditableHiddenInputProps = ComponentProps<typeof Editable.HiddenInput>

export const EditableContext = Editable.Context
export type EditableContextProps = ComponentProps<typeof Editable.Context>

export const useEditableContext = Editable.useContext
