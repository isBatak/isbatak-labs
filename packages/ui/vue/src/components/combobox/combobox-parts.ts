import {
  createParts,
  environment,
  field,
  locale,
  type PartComponent,
  type PolymorphicSlots,
  presence,
} from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/combobox"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

import { withGeneratedId } from "../../utils/with-generated-id"
import { labelFromGroup } from "../collection/collection-types"

export const Combobox = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    trigger: { tag: "button", props: ["focusable"] },
    clearTrigger: "button",
    positioner: "div",
    content: "div",
    list: "div",
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    item: { tag: "div", scope: true },
    itemText: { tag: "span", from: "item", props: [] },
    itemIndicator: { tag: "div", from: "item", props: [] },
    empty: "div",
    hiddenInput: { tag: "input", props: ["value"] },
  },
  [
    locale,
    environment,
    field({ ids: (ids) => ({ label: ids.label, input: ids.control }) }),
    presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
  ],
)

export const useCombobox = Combobox.useMachine
export const useComboboxContext = Combobox.useContext
export type UseComboboxProps = NonNullable<Parameters<typeof useCombobox>[0]>
export type UseComboboxReturn = ReturnType<typeof useCombobox>

export const ComboboxEmptyBase = defineComponent({
  name: "ComboboxEmptyBase",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Combobox.useContext()!
    return () =>
      h(Combobox.Empty as Component, attrs, () => (api.value.collection.size === 0 ? slots.default?.() : undefined))
  },
}) as unknown as typeof Combobox.Empty

export const ComboboxItemGroupBase = withGeneratedId(Combobox.ItemGroup, "ComboboxItemGroupBase")

/** Sends the selected value with a form, or one entry per value with `multiple`. */
export const ComboboxHiddenInputBase = defineComponent({
  name: "ComboboxHiddenInputBase",
  inheritAttrs: false,
  setup(_, { attrs }) {
    const { api, service } = Combobox.useContext()!
    return () => [
      h(Combobox.HiddenInput as Component, attrs),
      service.prop("multiple")
        ? api.value.value.map((value) => h(Combobox.HiddenInput as Component, { key: value, value }))
        : null,
    ]
  },
}) as unknown as PartComponent<Omit<ComponentProps<typeof Combobox.HiddenInput>, "value">, PolymorphicSlots>
