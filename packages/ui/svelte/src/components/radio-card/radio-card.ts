import type { ComponentProps } from "svelte"
import { RadioGroup } from "../radio-group/radio-group-parts.svelte"

export { default as RadioCardRoot, type RadioCardRootProps } from "./radio-card-root.svelte"
export { default as RadioCardLabel, type RadioCardLabelProps } from "./radio-card-label.svelte"
export { default as RadioCardIndicator, type RadioCardIndicatorProps } from "./radio-card-indicator.svelte"
export { default as RadioCardItem, type RadioCardItemProps } from "./radio-card-item.svelte"
export { default as RadioCardItemText, type RadioCardItemTextProps } from "./radio-card-item-text.svelte"
export { default as RadioCardItemControl, type RadioCardItemControlProps } from "./radio-card-item-control.svelte"
export { default as RadioCardItemIndicator, type RadioCardItemIndicatorProps } from "./radio-card-item-indicator.svelte"
export { default as RadioCardItemContent, type RadioCardItemContentProps } from "./radio-card-item-content.svelte"
export {
  default as RadioCardItemDescription,
  type RadioCardItemDescriptionProps,
} from "./radio-card-item-description.svelte"
export { default as RadioCardItemAddon, type RadioCardItemAddonProps } from "./radio-card-item-addon.svelte"

export const RadioCardItemHiddenInput = RadioGroup.ItemHiddenInput
export type RadioCardItemHiddenInputProps = ComponentProps<typeof RadioGroup.ItemHiddenInput>

export const RadioCardContext = RadioGroup.Context
export type RadioCardContextProps = ComponentProps<typeof RadioGroup.Context>

export const RadioCardItemContext = RadioGroup.ItemContext
export type RadioCardItemContextProps = ComponentProps<typeof RadioGroup.ItemContext>

export const useRadioCard = RadioGroup.useMachine
export const useRadioCardContext = RadioGroup.useContext
export const useRadioCardItemContext = RadioGroup.useItemContext
export type UseRadioCardProps = Exclude<Parameters<typeof useRadioCard>[0], () => unknown>
export type UseRadioCardReturn = ReturnType<typeof useRadioCard>
