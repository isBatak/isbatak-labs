"use client"

import { createParts, environment, locale } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/listbox"
import { type ComponentProps, type ReactNode, useId } from "react"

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

interface ListboxValueTextBaseProps extends ComponentProps<typeof Listbox.ValueText> {
  /** What shows while nothing is selected. */
  placeholder?: string | undefined
  /** Shown in place of the value. */
  children?: ReactNode
}

export function ListboxValueTextBase({ children, placeholder, ...props }: ListboxValueTextBaseProps) {
  const { api } = Listbox.useContext()!
  return <Listbox.ValueText {...props}>{children || api.valueAsString || placeholder}</Listbox.ValueText>
}

export function ListboxEmptyBase({ children, ...props }: ComponentProps<typeof Listbox.Empty>) {
  const { api } = Listbox.useContext()!
  return <Listbox.Empty {...props}>{api.collection.size === 0 ? children : null}</Listbox.Empty>
}

type ListboxItemGroupBaseProps = Omit<ComponentProps<typeof Listbox.ItemGroup>, "id"> & { id?: string | undefined }

export function ListboxItemGroupBase(props: ListboxItemGroupBaseProps) {
  const id = useId()
  return <Listbox.ItemGroup {...props} id={props.id ?? id} />
}
