"use client"

import { createParts, environment, locale } from "@isbatak/ark-kit/react"
import type { CollectionItem } from "@zag-js/collection"
import * as machine from "@zag-js/scroll-picker"
import { type ComponentProps, type JSX } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { scrollPicker } from "@isbatak/panda-ds/recipes"

import { type WithCollectionProps } from "../collection/collection-types"

const ScrollPicker = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    item: { tag: "div", scope: true },
    viewport: "div",
    indicator: "div",
    hiddenInput: "input",
  },
  [locale, environment],
)

const { withProvider, withContext } = createSlotRecipeContext(scrollPicker)

const StyledScrollPickerRoot = withProvider(ScrollPicker.Root, "root")

export type ScrollPickerRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
  ComponentProps<typeof StyledScrollPickerRoot>,
  machine.Props<T>
>

const itemHeights = { sm: 32, md: 36, lg: 48 }

const itemHeightOf = (size: unknown) => itemHeights[size as keyof typeof itemHeights] ?? itemHeights.md

/** `itemHeight` follows `size` unless you pass one. */
export function ScrollPickerRoot<T extends CollectionItem>(props: ScrollPickerRootProps<T>): JSX.Element {
  const rootProps = props as ComponentProps<typeof StyledScrollPickerRoot>
  return <StyledScrollPickerRoot {...rootProps} itemHeight={props.itemHeight ?? itemHeightOf(props.size)} />
}

export const ScrollPickerRootProvider = withProvider(ScrollPicker.RootProvider, "root")
export type ScrollPickerRootProviderProps = ComponentProps<typeof ScrollPickerRootProvider>

export const ScrollPickerLabel = withContext(ScrollPicker.Label, "label")
export type ScrollPickerLabelProps = ComponentProps<typeof ScrollPickerLabel>

export const ScrollPickerControl = withContext(ScrollPicker.Control, "control")
export type ScrollPickerControlProps = ComponentProps<typeof ScrollPickerControl>

export const ScrollPickerItem = withContext(ScrollPicker.Item, "item")
export type ScrollPickerItemProps = ComponentProps<typeof ScrollPickerItem>

/** Renders the collection's items unless you pass your own. */
function CollectionViewport({ children, ...props }: ComponentProps<typeof ScrollPicker.Viewport>) {
  const { collection } = ScrollPicker.useContext()!.api
  return (
    <ScrollPicker.Viewport {...props}>
      {children ??
        collection.items.map((item) => (
          <ScrollPickerItem key={collection.getItemValue(item)} item={item}>
            {collection.stringifyItem(item)}
          </ScrollPickerItem>
        ))}
    </ScrollPicker.Viewport>
  )
}

export const ScrollPickerViewport = withContext(CollectionViewport, "viewport")
export type ScrollPickerViewportProps = ComponentProps<typeof ScrollPickerViewport>

export const ScrollPickerIndicator = withContext(ScrollPicker.Indicator, "indicator")
export type ScrollPickerIndicatorProps = ComponentProps<typeof ScrollPickerIndicator>

export const ScrollPickerHiddenInput = ScrollPicker.HiddenInput
export type ScrollPickerHiddenInputProps = ComponentProps<typeof ScrollPickerHiddenInput>

export const ScrollPickerContext = ScrollPicker.Context
export type ScrollPickerContextProps = ComponentProps<typeof ScrollPickerContext>

export const ScrollPickerItemContext = ScrollPicker.ItemContext
export type ScrollPickerItemContextProps = ComponentProps<typeof ScrollPickerItemContext>

export const useScrollPicker = ScrollPicker.useMachine
export const useScrollPickerContext = ScrollPicker.useContext
export const useScrollPickerItemContext = ScrollPicker.useItemContext
export type UseScrollPickerProps = NonNullable<Parameters<typeof useScrollPicker>[0]>
export type UseScrollPickerReturn = ReturnType<typeof useScrollPicker>
