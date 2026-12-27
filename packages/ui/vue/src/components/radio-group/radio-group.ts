import { radioGroup } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { type FunctionalComponent, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { RadioGroup, RadioIndicator } from "./radio-group-parts"

const { withProvider, withContext } = createSlotRecipeContext(radioGroup)

export const RadioGroupRoot = withProvider(RadioGroup.Root, "root")
export type RadioGroupRootProps = ComponentProps<typeof RadioGroupRoot>

export const RadioGroupRootProvider = withProvider(RadioGroup.RootProvider, "root")
export type RadioGroupRootProviderProps = ComponentProps<typeof RadioGroupRootProvider>

export const RadioGroupLabel = withContext(RadioGroup.Label, "label")
export type RadioGroupLabelProps = ComponentProps<typeof RadioGroupLabel>

export const RadioGroupItem = withContext(RadioGroup.Item, "item")
export type RadioGroupItemProps = ComponentProps<typeof RadioGroupItem>

export const RadioGroupItemText = withContext(RadioGroup.ItemText, "itemText")
export type RadioGroupItemTextProps = ComponentProps<typeof RadioGroupItemText>

const RadioGroupDot = defineComponent({
  name: "RadioGroupDot",
  setup() {
    const item = RadioGroup.useItemContext()
    return () => (item.value.checked ? h("span", { class: "dot" }) : null)
  },
})

const StyledItemControl = withContext(RadioGroup.ItemControl, "itemControl")

export type RadioGroupItemControlProps = ComponentProps<typeof StyledItemControl>
export const RadioGroupItemControl: FunctionalComponent<RadioGroupItemControlProps> = (props, { slots }) =>
  h(StyledItemControl, props, () => slots.default?.() ?? h(RadioGroupDot))

export const RadioGroupItemIndicator = RadioGroupItemControl
export type RadioGroupItemIndicatorProps = RadioGroupItemControlProps

export const RadioGroupIndicator = withContext(RadioIndicator, "indicator")
export type RadioGroupIndicatorProps = ComponentProps<typeof RadioGroupIndicator>

export const RadioGroupItemHiddenInput = RadioGroup.ItemHiddenInput
export type RadioGroupItemHiddenInputProps = ComponentProps<typeof RadioGroupItemHiddenInput>

export const RadioGroupContext = RadioGroup.Context
export type RadioGroupContextProps = ComponentProps<typeof RadioGroupContext>

export const RadioGroupItemContext = RadioGroup.ItemContext
export type RadioGroupItemContextProps = ComponentProps<typeof RadioGroupItemContext>

export const useRadioGroup = RadioGroup.useMachine
export const useRadioGroupContext = RadioGroup.useContext
export const useRadioGroupItemContext = RadioGroup.useItemContext
export type UseRadioGroupProps = NonNullable<Parameters<typeof useRadioGroup>[0]>
export type UseRadioGroupReturn = ReturnType<typeof useRadioGroup>
