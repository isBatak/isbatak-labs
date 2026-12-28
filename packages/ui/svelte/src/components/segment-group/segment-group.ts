import type { ComponentProps } from "svelte"
import { RadioGroup } from "../radio-group/radio-group-parts.svelte"

export { default as SegmentGroupRoot, type SegmentGroupRootProps } from "./segment-group-root.svelte"
export { default as SegmentGroupIndicator, type SegmentGroupIndicatorProps } from "./segment-group-indicator.svelte"
export { default as SegmentGroupItem, type SegmentGroupItemProps } from "./segment-group-item.svelte"
export { default as SegmentGroupItemText, type SegmentGroupItemTextProps } from "./segment-group-item-text.svelte"
export {
  default as SegmentGroupItemControl,
  type SegmentGroupItemControlProps,
} from "./segment-group-item-control.svelte"

export const SegmentGroupItemHiddenInput = RadioGroup.ItemHiddenInput
export type SegmentGroupItemHiddenInputProps = ComponentProps<typeof RadioGroup.ItemHiddenInput>

export const SegmentGroupContext = RadioGroup.Context
export type SegmentGroupContextProps = ComponentProps<typeof RadioGroup.Context>

export const SegmentGroupItemContext = RadioGroup.ItemContext
export type SegmentGroupItemContextProps = ComponentProps<typeof RadioGroup.ItemContext>

export const useSegmentGroup = RadioGroup.useMachine
export const useSegmentGroupContext = RadioGroup.useContext
export const useSegmentGroupItemContext = RadioGroup.useItemContext
export type UseSegmentGroupProps = Exclude<Parameters<typeof useSegmentGroup>[0], () => unknown>
export type UseSegmentGroupReturn = ReturnType<typeof useSegmentGroup>
