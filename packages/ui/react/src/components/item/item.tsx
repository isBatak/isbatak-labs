"use client"

import { ark } from "@isbatak/ark-kit/react/factory"
import { splitProps } from "@isbatak/panda-ds/helpers"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { type ItemVariantProps, item } from "@isbatak/panda-ds/recipes"
import type { ComponentProps } from "react"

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

export interface ItemGroupProps extends Omit<StackProps, "separator">, ItemVariantProps {}

export function ItemGroup(props: ItemGroupProps) {
  const [variantProps, stackProps] = splitProps(props, item.variantKeys)
  return (
    <PropsProvider value={variantProps}>
      <Stack gap="0" {...stackProps} />
    </PropsProvider>
  )
}
