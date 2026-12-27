import { ark } from "@isbatak/ark-kit/vue"
import { actionItem } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import type { ComponentProps } from "vue-component-type-helpers"

const { withProvider, withContext, PropsProvider } = createSlotRecipeContext(actionItem)

export const ActionItemRoot = withProvider(ark.div, "root")
export type ActionItemRootProps = ComponentProps<typeof ActionItemRoot>

export const ActionItemPropsProvider = PropsProvider

export const ActionItemStartElement = withContext(ark.span, "startElement")
export type ActionItemStartElementProps = ComponentProps<typeof ActionItemStartElement>

export const ActionItemLabel = withContext(ark.span, "label")
export type ActionItemLabelProps = ComponentProps<typeof ActionItemLabel>

export const ActionItemEndElement = withContext(ark.span, "endElement")
export type ActionItemEndElementProps = ComponentProps<typeof ActionItemEndElement>

export const ActionItemControlElement = withContext(ark.div, "controlElement")
export type ActionItemControlElementProps = ComponentProps<typeof ActionItemControlElement>
