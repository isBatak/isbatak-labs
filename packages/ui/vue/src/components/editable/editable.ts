import type { ComponentProps } from "vue-component-type-helpers"
import { Editable, EditablePreviewText, EditableRootBase } from "./editable-parts"
import { editable } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"

const { withProvider, withContext } = createSlotRecipeContext(editable)

export const EditableRoot = withProvider(EditableRootBase, "root")
export type EditableRootProps = ComponentProps<typeof EditableRoot>

export const EditableRootProvider = withProvider(Editable.RootProvider, "root")
export type EditableRootProviderProps = ComponentProps<typeof EditableRootProvider>

export const EditableLabel = withContext(Editable.Label, "label")
export type EditableLabelProps = ComponentProps<typeof EditableLabel>

export const EditableArea = withContext(Editable.Area, "area")
export type EditableAreaProps = ComponentProps<typeof EditableArea>

export const EditablePreview = withContext(EditablePreviewText, "preview")
export type EditablePreviewProps = ComponentProps<typeof EditablePreview>

export const EditableInput = withContext(Editable.Input, "input")
export type EditableInputProps = ComponentProps<typeof EditableInput>

export const EditableHiddenInput = Editable.HiddenInput
export type EditableHiddenInputProps = ComponentProps<typeof EditableHiddenInput>

export const EditableControl = withContext(Editable.Control, "control")
export type EditableControlProps = ComponentProps<typeof EditableControl>

export const EditableEditTrigger = withContext(Editable.EditTrigger, "editTrigger")
export type EditableEditTriggerProps = ComponentProps<typeof EditableEditTrigger>

export const EditableSubmitTrigger = withContext(Editable.SubmitTrigger, "submitTrigger")
export type EditableSubmitTriggerProps = ComponentProps<typeof EditableSubmitTrigger>

export const EditableCancelTrigger = withContext(Editable.CancelTrigger, "cancelTrigger")
export type EditableCancelTriggerProps = ComponentProps<typeof EditableCancelTrigger>

export const EditableContext = Editable.Context
export type EditableContextProps = ComponentProps<typeof EditableContext>

export const useEditableContext = Editable.useContext
