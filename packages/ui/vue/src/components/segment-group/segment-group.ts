import type { ComponentProps } from "vue-component-type-helpers"
import { RadioGroup, RadioIndicator } from "../radio-group/radio-group-parts"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { segmentGroup } from "@isbatak/panda-ds/recipes"

const { withProvider, withContext } = createSlotRecipeContext(segmentGroup)

export const SegmentGroupRoot = withProvider(RadioGroup.Root, "root")
export type SegmentGroupRootProps = ComponentProps<typeof SegmentGroupRoot>

export const SegmentGroupIndicator = withContext(RadioIndicator, "indicator")
export type SegmentGroupIndicatorProps = ComponentProps<typeof SegmentGroupIndicator>

export const SegmentGroupItem = withContext(RadioGroup.Item, "item")
export type SegmentGroupItemProps = ComponentProps<typeof SegmentGroupItem>

export const SegmentGroupItemText = withContext(RadioGroup.ItemText, "itemText")
export type SegmentGroupItemTextProps = ComponentProps<typeof SegmentGroupItemText>

export const SegmentGroupItemControl = withContext(RadioGroup.ItemControl, "itemControl")
export type SegmentGroupItemControlProps = ComponentProps<typeof SegmentGroupItemControl>

export const SegmentGroupItemHiddenInput = RadioGroup.ItemHiddenInput

export const SegmentGroupContext = RadioGroup.Context
export type SegmentGroupContextProps = ComponentProps<typeof SegmentGroupContext>

export const SegmentGroupItemContext = RadioGroup.ItemContext
export type SegmentGroupItemContextProps = ComponentProps<typeof SegmentGroupItemContext>

export const useSegmentGroup = RadioGroup.useMachine
export const useSegmentGroupContext = RadioGroup.useContext
export const useSegmentGroupItemContext = RadioGroup.useItemContext
export type UseSegmentGroupProps = NonNullable<Parameters<typeof useSegmentGroup>[0]>
export type UseSegmentGroupReturn = ReturnType<typeof useSegmentGroup>
