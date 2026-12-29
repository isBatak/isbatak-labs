import { ark } from "@isbatak/ark-kit/vue"
import { splitProps } from "@isbatak/panda-ds/helpers"
import { type ItemVariantProps, item } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { type FunctionalComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

import { Stack, type StackProps } from "../stack"

const { withProvider, withContext, PropsProvider } = createSlotRecipeContext(item)

export const ItemRoot = withProvider(ark.div, "root")
export type ItemRootProps = ComponentProps<typeof ItemRoot>

export const ItemPropsProvider = PropsProvider

export const ItemMedia = withContext(ark.span, "media")
export type ItemMediaProps = ComponentProps<typeof ItemMedia>

export const ItemContent = withContext(ark.span, "content")
export type ItemContentProps = ComponentProps<typeof ItemContent>

export const ItemTitle = withContext(ark.span, "title")
export type ItemTitleProps = ComponentProps<typeof ItemTitle>

export const ItemDescription = withContext(ark.span, "description")
export type ItemDescriptionProps = ComponentProps<typeof ItemDescription>

export const ItemActions = withContext(ark.span, "actions")
export type ItemActionsProps = ComponentProps<typeof ItemActions>

export const ItemHeader = withContext(ark.div, "header")
export type ItemHeaderProps = ComponentProps<typeof ItemHeader>

export const ItemFooter = withContext(ark.div, "footer")
export type ItemFooterProps = ComponentProps<typeof ItemFooter>

export type ItemGroupProps = Omit<StackProps, "separator"> & ItemVariantProps

export const ItemGroup: FunctionalComponent<ItemGroupProps> = (props, { slots }) => {
  const [variantProps, stackProps] = splitProps(props, item.variantKeys)
  return h(PropsProvider, { value: variantProps }, () => h(Stack, { gap: "0", ...stackProps }, slots))
}
