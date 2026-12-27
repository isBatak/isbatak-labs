"use client"

import { createParts, environment, field, locale, presence } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/select"
import { type ComponentProps, type ReactNode, useId } from "react"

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
      children: ({ value, collection }) => (
        <>
          {value.length === 0 && <option value="" />}
          {collection.items.map((item) => (
            <option
              key={collection.getItemValue(item)}
              value={collection.getItemValue(item) ?? ""}
              disabled={collection.getItemDisabled(item)}
            >
              {collection.stringifyItem(item)}
            </option>
          ))}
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
  children?: ReactNode
}

export function SelectValueTextBase({ children, placeholder, ...props }: SelectValueTextBaseProps) {
  const { api } = Select.useContext()!
  return <Select.ValueText {...props}>{children || api.valueAsString || placeholder}</Select.ValueText>
}

type SelectItemGroupBaseProps = Omit<ComponentProps<typeof Select.ItemGroup>, "id"> & { id?: string | undefined }

export function SelectItemGroupBase(props: SelectItemGroupBaseProps) {
  const id = useId()
  return <Select.ItemGroup {...props} id={props.id ?? id} />
}
