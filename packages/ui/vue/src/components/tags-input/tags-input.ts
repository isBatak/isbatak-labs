import { createParts, environment, field, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/tags-input"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { tagsInput } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"

const TagsInput = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    clearTrigger: "button",
    item: { tag: "div", scope: true },
    itemPreview: { tag: "div", from: "item" },
    itemText: { tag: "span", from: "item" },
    itemInput: { tag: "input", from: "item" },
    itemRemoveTrigger: { tag: "button", from: "item" },
    hiddenInput: { tag: "input", props: ["value"] },
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, input: ids.control }) })],
)

const { withProvider, withContext } = createSlotRecipeContext(tagsInput)

export const TagsInputRoot = withProvider(TagsInput.Root, "root")
export type TagsInputRootProps = ComponentProps<typeof TagsInputRoot>

export const TagsInputRootProvider = withProvider(TagsInput.RootProvider, "root")
export type TagsInputRootProviderProps = ComponentProps<typeof TagsInputRootProvider>

export const TagsInputLabel = withContext(TagsInput.Label, "label")
export type TagsInputLabelProps = ComponentProps<typeof TagsInputLabel>

export const TagsInputControl = withContext(TagsInput.Control, "control")
export type TagsInputControlProps = ComponentProps<typeof TagsInputControl>

export const TagsInputInput = withContext(TagsInput.Input, "input")
export type TagsInputInputProps = ComponentProps<typeof TagsInputInput>

export const TagsInputClearTrigger = withContext(TagsInput.ClearTrigger, "clearTrigger")
export type TagsInputClearTriggerProps = ComponentProps<typeof TagsInputClearTrigger>

export const TagsInputItem = withContext(TagsInput.Item, "item")
export type TagsInputItemProps = ComponentProps<typeof TagsInputItem>

export const TagsInputItemPreview = withContext(TagsInput.ItemPreview, "itemPreview")
export type TagsInputItemPreviewProps = ComponentProps<typeof TagsInputItemPreview>

export const TagsInputItemText = withContext(TagsInput.ItemText, "itemText")
export type TagsInputItemTextProps = ComponentProps<typeof TagsInputItemText>

export const TagsInputItemInput = withContext(TagsInput.ItemInput, "itemInput")
export type TagsInputItemInputProps = ComponentProps<typeof TagsInputItemInput>

export const TagsInputItemDeleteTrigger = withContext(TagsInput.ItemRemoveTrigger, "itemDeleteTrigger")
export type TagsInputItemDeleteTriggerProps = ComponentProps<typeof TagsInputItemDeleteTrigger>

export type TagsInputHiddenInputProps = ComponentProps<typeof TagsInput.HiddenInput>

/** Submits every tag under the root's `name`, and validates `required`. */
export const TagsInputHiddenInput = defineComponent({
  name: "TagsInputHiddenInput",
  inheritAttrs: false,
  setup(_, { attrs }) {
    const { api } = TagsInput.useContext()!
    return () => [
      h(TagsInput.HiddenInput as Component, attrs),
      ...api.value.value.map((value, key) => h(TagsInput.HiddenInput as Component, { key, value })),
    ]
  },
}) as unknown as typeof TagsInput.HiddenInput

export const TagsInputContext = TagsInput.Context
export type TagsInputContextProps = ComponentProps<typeof TagsInputContext>

export const TagsInputItemContext = TagsInput.ItemContext
export type TagsInputItemContextProps = ComponentProps<typeof TagsInputItemContext>

export const useTagsInput = TagsInput.useMachine
export const useTagsInputContext = TagsInput.useContext
export type UseTagsInputProps = NonNullable<Parameters<typeof useTagsInput>[0]>
export type UseTagsInputReturn = ReturnType<typeof useTagsInput>
