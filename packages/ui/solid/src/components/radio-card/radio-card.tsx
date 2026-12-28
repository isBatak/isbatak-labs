import { RadioGroup, RadioIndicator } from "../radio-group/radio-group-parts"
import type { ComponentProps } from "@solidjs/web"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { radioCard } from "@isbatak/panda-ds/recipes"

const { withProvider, withContext } = createSlotRecipeContext(radioCard)

export const RadioCardRoot = withProvider(RadioGroup.Root, "root")
export type RadioCardRootProps = ComponentProps<typeof RadioCardRoot>

export const RadioCardLabel = withContext(RadioGroup.Label, "label")
export type RadioCardLabelProps = ComponentProps<typeof RadioCardLabel>

export const RadioCardIndicator = withContext(RadioIndicator, "indicator")
export type RadioCardIndicatorProps = ComponentProps<typeof RadioCardIndicator>

export const RadioCardItem = withContext(RadioGroup.Item, "item")
export type RadioCardItemProps = ComponentProps<typeof RadioCardItem>

export const RadioCardItemText = withContext(RadioGroup.ItemText, "itemText")
export type RadioCardItemTextProps = ComponentProps<typeof RadioCardItemText>

export const RadioCardItemControl = withContext("div", "itemControl")
export type RadioCardItemControlProps = ComponentProps<typeof RadioCardItemControl>

const StyledRadioCardItemIndicator = withContext(RadioGroup.ItemControl, "itemIndicator")
export type RadioCardItemIndicatorProps = ComponentProps<typeof StyledRadioCardItemIndicator>

export const RadioCardItemIndicator = (props: RadioCardItemIndicatorProps) => (
  <StyledRadioCardItemIndicator {...props}>{props.children ?? <span class="dot" />}</StyledRadioCardItemIndicator>
)

export const RadioCardItemContent = withContext("div", "itemContent")
export type RadioCardItemContentProps = ComponentProps<typeof RadioCardItemContent>

export const RadioCardItemDescription = withContext("div", "itemDescription")
export type RadioCardItemDescriptionProps = ComponentProps<typeof RadioCardItemDescription>

export const RadioCardItemAddon = withContext("div", "itemAddon")
export type RadioCardItemAddonProps = ComponentProps<typeof RadioCardItemAddon>

export const RadioCardItemHiddenInput = RadioGroup.ItemHiddenInput

export const RadioCardContext = RadioGroup.Context
export type RadioCardContextProps = ComponentProps<typeof RadioCardContext>

export const RadioCardItemContext = RadioGroup.ItemContext
export type RadioCardItemContextProps = ComponentProps<typeof RadioCardItemContext>

export const useRadioCard = RadioGroup.useMachine
export const useRadioCardContext = RadioGroup.useContext
export const useRadioCardItemContext = RadioGroup.useItemContext
export type UseRadioCardProps = NonNullable<Parameters<typeof useRadioCard>[0]>
export type UseRadioCardReturn = ReturnType<typeof useRadioCard>
