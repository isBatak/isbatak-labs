import {
  createParts,
  definePrimitive,
  environment,
  field,
  locale,
  type PartComponent,
  type PolymorphicSlots,
  presence,
} from "@isbatak/ark-kit/vue"
import type { CollectionItem } from "@zag-js/collection"
import * as machine from "@zag-js/select"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

import { withGeneratedId } from "../../utils/with-generated-id"
import { labelFromGroup } from "../collection/collection-types"

/** The options say which of them are selected, since Vue writes `value` as one string, which `multiple` can't match. */
function connect<T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) {
  const api = machine.connect(service, normalize)
  return {
    ...api,
    getHiddenSelectProps: (): T["select"] => ({ ...api.getHiddenSelectProps(), value: undefined }),
  }
}

export const Select = createParts(
  definePrimitive({ ...machine, connect }),
  {
    root: "div",
    label: "label",
    control: "div",
    trigger: "button",
    valueText: "span",
    indicator: "div",
    clearTrigger: "button",
    positioner: "div",
    content: "div",
    list: "div",
    itemGroup: { tag: "div", scope: true },
    itemGroupLabel: { tag: "div", from: "itemGroup", props: [], resolve: labelFromGroup },
    item: { tag: "div", scope: true },
    itemText: { tag: "span", from: "item", props: [] },
    itemIndicator: { tag: "div", from: "item", props: [] },
    hiddenSelect: {
      tag: "select",
      children: (api) => [
        api.value.length === 0 ? h("option", { value: "", selected: !api.multiple }) : null,
        ...api.collection.items.map((item: CollectionItem) => {
          const value = api.collection.getItemValue(item) ?? ""
          const disabled = api.collection.getItemDisabled(item)
          return h(
            "option",
            { key: value, value, disabled, selected: api.value.includes(value) },
            api.collection.stringifyItem(item) ?? "",
          )
        }),
      ],
    },
  },
  [
    locale,
    environment,
    field({ ids: (ids) => ({ label: ids.label, hiddenSelect: ids.control }) }),
    presence({ parts: "content", gate: ["positioner"], controls: ["trigger"] }),
  ],
)

export const useSelect = Select.useMachine
export const useSelectContext = Select.useContext
export type UseSelectProps = NonNullable<Parameters<typeof useSelect>[0]>
export type UseSelectReturn = ReturnType<typeof useSelect>

interface SelectValueTextBaseProps {
  /** What shows while nothing is selected. */
  placeholder?: string | undefined
}

export const SelectValueTextBase = defineComponent({
  name: "SelectValueTextBase",
  inheritAttrs: false,
  props: { placeholder: String },
  setup(props, { attrs, slots }) {
    const { api } = Select.useContext()!
    return () =>
      h(Select.ValueText as Component, attrs, () => slots.default?.() ?? (api.value.valueAsString || props.placeholder))
  },
}) as unknown as PartComponent<ComponentProps<typeof Select.ValueText> & SelectValueTextBaseProps, PolymorphicSlots>

export const SelectItemGroupBase = withGeneratedId(Select.ItemGroup, "SelectItemGroupBase")
