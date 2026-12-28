import { ark } from "@isbatak/ark-kit/solid"
import { Popover } from "../popover/popover-parts"
import type { ComponentProps } from "@solidjs/web"
import { omit, Show, children } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { actionBar } from "@isbatak/panda-ds/recipes"

import { CloseButton } from "../button/close-button"

const { withRootProvider, withContext } = createSlotRecipeContext(actionBar)

export const ActionBarRoot = withRootProvider(Popover.Root, {
  defaultProps: {
    lazyMount: true,
    unmountOnExit: true,
    modal: false,
    initialFocusEl: false,
    dismissable: ({ reason }) => reason === "escape-key",
  },
})
export type ActionBarRootProps = ComponentProps<typeof ActionBarRoot>

export const ActionBarPositioner = withContext(ark.div, "positioner")
export type ActionBarPositionerProps = ComponentProps<typeof ActionBarPositioner>

export const ActionBarContent = withContext(Popover.Content, "content")
export type ActionBarContentProps = ComponentProps<typeof ActionBarContent>

export const ActionBarSeparator = withContext(ark.div, "separator")
export type ActionBarSeparatorProps = ComponentProps<typeof ActionBarSeparator>

export const ActionBarSelectionTrigger = withContext(ark.button, "selectionTrigger")
export type ActionBarSelectionTriggerProps = ComponentProps<typeof ActionBarSelectionTrigger>

const StyledActionBarCloseTrigger = withContext(Popover.CloseTrigger, "closeTrigger")
export type ActionBarCloseTriggerProps = ComponentProps<typeof StyledActionBarCloseTrigger>

export function ActionBarCloseTrigger(props: ActionBarCloseTriggerProps) {
  const rest = omit(props, "children")
  const content = children(() => props.children)
  return (
    <Show
      when={content()}
      fallback={
        <StyledActionBarCloseTrigger
          asChild={(triggerProps) => <CloseButton {...triggerProps()} size="sm" />}
          {...rest}
        />
      }
    >
      <StyledActionBarCloseTrigger {...rest}>{content()}</StyledActionBarCloseTrigger>
    </Show>
  )
}

export const ActionBarContext = Popover.Context
export type ActionBarContextProps = ComponentProps<typeof Popover.Context>
