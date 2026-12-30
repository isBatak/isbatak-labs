import { createParts, environment, locale } from "@isbatak/ark-kit/vue"
import { scrollPickerMachine } from "./scroll-picker-machine"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { scrollPicker } from "@isbatak/panda-ds/recipes"

const ScrollPicker = createParts(
  scrollPickerMachine,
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

const itemHeights = { sm: 32, md: 36, lg: 48 }

const itemHeightOf = (size: unknown) => itemHeights[size as keyof typeof itemHeights] ?? itemHeights.md

/** `itemHeight` follows `size` unless you pass one. */
export const ScrollPickerRoot = defineComponent({
  name: "ScrollPickerRoot",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(
        StyledScrollPickerRoot as Component,
        { ...attrs, itemHeight: attrs.itemHeight ?? attrs["item-height"] ?? itemHeightOf(attrs.size) },
        slots,
      )
  },
}) as unknown as typeof StyledScrollPickerRoot
export type ScrollPickerRootProps = ComponentProps<typeof ScrollPickerRoot>

export const ScrollPickerRootProvider = withProvider(ScrollPicker.RootProvider, "root")
export type ScrollPickerRootProviderProps = ComponentProps<typeof ScrollPickerRootProvider>

export const ScrollPickerLabel = withContext(ScrollPicker.Label, "label")
export type ScrollPickerLabelProps = ComponentProps<typeof ScrollPickerLabel>

export const ScrollPickerControl = withContext(ScrollPicker.Control, "control")
export type ScrollPickerControlProps = ComponentProps<typeof ScrollPickerControl>

export const ScrollPickerItem = withContext(ScrollPicker.Item, "item")
export type ScrollPickerItemProps = ComponentProps<typeof ScrollPickerItem>

/** Renders the collection's items unless you pass your own. */
const CollectionViewport = defineComponent({
  name: "ScrollPickerCollectionViewport",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = ScrollPicker.useContext()!
    return () => {
      const { collection } = api.value
      return h(
        ScrollPicker.Viewport as Component,
        attrs,
        () =>
          slots.default?.() ??
          collection.items.map((item) =>
            h(ScrollPickerItem as Component, { key: collection.getItemValue(item)!, item }, () =>
              collection.stringifyItem(item),
            ),
          ),
      )
    }
  },
}) as unknown as typeof ScrollPicker.Viewport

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
