import type { ComponentProps } from "svelte"
import { TagsInput } from "./tags-input-parts"

export { default as TagsInputHiddenInput, type TagsInputHiddenInputProps } from "./tags-input-hidden-input.svelte"

export const TagsInputContext = TagsInput.Context
export type TagsInputContextProps = ComponentProps<typeof TagsInput.Context>

export const TagsInputItemContext = TagsInput.ItemContext
export type TagsInputItemContextProps = ComponentProps<typeof TagsInput.ItemContext>

export const useTagsInput = TagsInput.useMachine
export const useTagsInputContext = TagsInput.useContext
export const useTagsInputItemContext = TagsInput.useItemContext
export type UseTagsInputProps = Exclude<Parameters<typeof useTagsInput>[0], () => unknown>
export type UseTagsInputReturn = ReturnType<typeof useTagsInput>
