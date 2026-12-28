import { createParts, environment, field, locale, presence } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/select"
import type { ComponentProps, JSX } from "@solidjs/web"
import { createUniqueId, For, omit, Show } from "solid-js"

import { labelFromGroup } from "../collection/collection-types"

export const Select = createParts(
  machine,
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
      children: (api) => (
        <>
          <Show when={api().value.length === 0}>
            <option value="" />
          </Show>
          <For each={api().collection.items}>
            {(item) => (
              <option
                value={api().collection.getItemValue(item) ?? ""}
                disabled={api().collection.getItemDisabled(item)}
              >
                {api().collection.stringifyItem(item)}
              </option>
            )}
          </For>
        </>
      ),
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

interface SelectValueTextBaseProps extends ComponentProps<typeof Select.ValueText> {
  /** What shows while nothing is selected. */
  placeholder?: string | undefined
  /** Shown in place of the value. */
  children?: JSX.Element
}

export function SelectValueTextBase(props: SelectValueTextBaseProps) {
  const { api } = Select.useContext()!
  const rest = omit(props, "children", "placeholder")
  return <Select.ValueText {...rest}>{props.children || api().valueAsString || props.placeholder}</Select.ValueText>
}

type SelectItemGroupBaseProps = Omit<ComponentProps<typeof Select.ItemGroup>, "id"> & { id?: string | undefined }

export function SelectItemGroupBase(props: SelectItemGroupBaseProps) {
  const id = createUniqueId()
  return <Select.ItemGroup {...props} id={props.id ?? id} />
}
