import { createParts, environment, locale, presence } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/dialog"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { dialog } from "@isbatak/panda-ds/recipes"
import { CloseButton } from "../button"

const Dialog = createParts(
  machine,
  {
    trigger: { tag: "button", props: ["value"] },
    backdrop: "div",
    positioner: "div",
    content: "div",
    title: "h2",
    description: "div",
    closeTrigger: "button",
  },
  [locale, environment, presence({ parts: ["content", "backdrop"], gate: ["positioner"], controls: ["trigger"] })],
)

const { withRootProvider, withContext } = createSlotRecipeContext(dialog)

export const DialogRoot = withRootProvider(Dialog.Root, {
  defaultProps: { lazyMount: true, unmountOnExit: true },
})
export type DialogRootProps = ComponentProps<typeof DialogRoot>

export const DialogRootProvider = withRootProvider(Dialog.RootProvider, {
  defaultProps: { lazyMount: true, unmountOnExit: true },
})
export type DialogRootProviderProps = ComponentProps<typeof DialogRootProvider>

export const DialogTrigger = withContext(Dialog.Trigger, "trigger")
export type DialogTriggerProps = ComponentProps<typeof DialogTrigger>

export const DialogBackdrop = withContext(Dialog.Backdrop, "backdrop")
export type DialogBackdropProps = ComponentProps<typeof DialogBackdrop>

export const DialogPositioner = withContext(Dialog.Positioner, "positioner")
export type DialogPositionerProps = ComponentProps<typeof DialogPositioner>

export const DialogContent = withContext(Dialog.Content, "content")
export type DialogContentProps = ComponentProps<typeof DialogContent>

export const DialogTitle = withContext(Dialog.Title, "title")
export type DialogTitleProps = ComponentProps<typeof DialogTitle>

export const DialogDescription = withContext(Dialog.Description, "description")
export type DialogDescriptionProps = ComponentProps<typeof DialogDescription>

const StyledDialogCloseTrigger = withContext(Dialog.CloseTrigger, "closeTrigger")
export type DialogCloseTriggerProps = ComponentProps<typeof StyledDialogCloseTrigger>

export const DialogCloseTrigger = defineComponent({
  name: "DialogCloseTrigger",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      slots.default
        ? h(StyledDialogCloseTrigger as Component, attrs, slots)
        : h(StyledDialogCloseTrigger as Component, { asChild: true, ...attrs }, () => h(CloseButton, { size: "sm" }))
  },
}) as unknown as typeof StyledDialogCloseTrigger

export const DialogActionTrigger = Dialog.CloseTrigger
export type DialogActionTriggerProps = ComponentProps<typeof DialogActionTrigger>

export const DialogHeader = withContext("div", "header")
export type DialogHeaderProps = ComponentProps<typeof DialogHeader>

export const DialogBody = withContext("div", "body")
export type DialogBodyProps = ComponentProps<typeof DialogBody>

export const DialogFooter = withContext("div", "footer")
export type DialogFooterProps = ComponentProps<typeof DialogFooter>

export const DialogContext = Dialog.Context
export type DialogContextProps = ComponentProps<typeof DialogContext>

export const useDialog = Dialog.useMachine
export const useDialogContext = Dialog.useContext
export type UseDialogProps = NonNullable<Parameters<typeof useDialog>[0]>
export type UseDialogReturn = ReturnType<typeof useDialog>
