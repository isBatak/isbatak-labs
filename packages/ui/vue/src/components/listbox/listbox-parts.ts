import { createParts, environment, locale, type PartComponent, type PolymorphicSlots } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/listbox"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

import { withGeneratedId } from "../../utils/with-generated-id"
import { labelFromGroup } from "../collection/collection-types"

export const Listbox = createParts(
  machine,
  {
    root: "div",
    label: "label",
    input: { tag: "input", props: ["autoHighlight", "keyboardPriority"] },
    content: "div",
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    item: { tag: "div", scope: true },
    itemText: { tag: "span", from: "item", props: [] },
    itemIndicator: { tag: "div", from: "item", props: [] },
    valueText: "span",
    empty: "div",
  },
  [locale, environment],
)

export const useListbox = Listbox.useMachine
export const useListboxContext = Listbox.useContext
export type UseListboxProps = NonNullable<Parameters<typeof useListbox>[0]>
export type UseListboxReturn = ReturnType<typeof useListbox>

interface ListboxValueTextBaseProps {
  /** What shows while nothing is selected. */
  placeholder?: string | undefined
}

export const ListboxValueTextBase = defineComponent({
  name: "ListboxValueTextBase",
  inheritAttrs: false,
  props: { placeholder: String },
  setup(props, { attrs, slots }) {
    const { api } = Listbox.useContext()!
    return () =>
      h(
        Listbox.ValueText as Component,
        attrs,
        () => slots.default?.() ?? (api.value.valueAsString || props.placeholder),
      )
  },
}) as unknown as PartComponent<ComponentProps<typeof Listbox.ValueText> & ListboxValueTextBaseProps, PolymorphicSlots>

export const ListboxEmptyBase = defineComponent({
  name: "ListboxEmptyBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Listbox.useContext()!
    return () =>
      h(Listbox.Empty as Component, attrs, () => (api.value.collection.size === 0 ? slots.default?.() : undefined))
  },
}) as unknown as typeof Listbox.Empty

export const ListboxItemGroupBase = withGeneratedId(Listbox.ItemGroup, "ListboxItemGroupBase")
