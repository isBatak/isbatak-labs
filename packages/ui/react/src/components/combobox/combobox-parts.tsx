"use client"

import { createParts, environment, field, locale, presence } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/combobox"
import { type ComponentProps, useId } from "react"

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

export function ComboboxEmptyBase({ children, ...props }: ComponentProps<typeof Combobox.Empty>) {
  const { api } = Combobox.useContext()!
  return <Combobox.Empty {...props}>{api.collection.size === 0 ? children : null}</Combobox.Empty>
}

type ComboboxItemGroupBaseProps = Omit<ComponentProps<typeof Combobox.ItemGroup>, "id"> & { id?: string | undefined }

export function ComboboxItemGroupBase(props: ComboboxItemGroupBaseProps) {
  const id = useId()
  return <Combobox.ItemGroup {...props} id={props.id ?? id} />
}

/** Sends the selected value with a form, or one entry per value with `multiple`. */
export function ComboboxHiddenInputBase(props: Omit<ComponentProps<typeof Combobox.HiddenInput>, "value">) {
  const { api, service } = Combobox.useContext()!
  return (
    <>
      <Combobox.HiddenInput {...props} />
      {service.prop("multiple") && api.value.map((value) => <Combobox.HiddenInput key={value} value={value} />)}
    </>
  )
}
