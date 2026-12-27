import { createParts, environment, field, locale, presence } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/combobox"
import type { ComponentProps } from "@solidjs/web"
import { createUniqueId, For, omit, Show } from "solid-js"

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

export function ComboboxEmptyBase(props: ComponentProps<typeof Combobox.Empty>) {
  const { api } = Combobox.useContext()!
  const rest = omit(props, "children")
  return <Combobox.Empty {...rest}>{api().collection.size === 0 ? props.children : null}</Combobox.Empty>
}

type ComboboxItemGroupBaseProps = Omit<ComponentProps<typeof Combobox.ItemGroup>, "id"> & { id?: string | undefined }

export function ComboboxItemGroupBase(props: ComboboxItemGroupBaseProps) {
  const id = createUniqueId()
  return <Combobox.ItemGroup {...props} id={props.id ?? id} />
}

/** Sends the selected value with a form, or one entry per value with `multiple`. */
export function ComboboxHiddenInputBase(props: Omit<ComponentProps<typeof Combobox.HiddenInput>, "value">) {
  const { api, service } = Combobox.useContext()!
  return (
    <>
      <Combobox.HiddenInput {...props} />
      <Show when={service.prop("multiple")}>
        <For each={api().value}>{(value) => <Combobox.HiddenInput value={value} />}</For>
      </Show>
    </>
  )
}
