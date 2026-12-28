import type { ComponentProps } from "svelte"
import { Dialog } from "./dialog-parts"

export const DialogActionTrigger = Dialog.CloseTrigger
export type DialogActionTriggerProps = ComponentProps<typeof Dialog.CloseTrigger>

export const DialogContext = Dialog.Context
export type DialogContextProps = ComponentProps<typeof Dialog.Context>

export const useDialog = Dialog.useMachine
export const useDialogContext = Dialog.useContext
export type UseDialogProps = Exclude<Parameters<typeof useDialog>[0], () => unknown>
export type UseDialogReturn = ReturnType<typeof useDialog>
