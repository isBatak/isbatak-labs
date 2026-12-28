import { ark } from "@isbatak/ark-kit/vue"
import { dataAttr } from "@zag-js/dom-query"
import { checkboxCard } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { Checkbox } from "../checkbox/checkbox-parts"

const { withProvider, withContext } = createSlotRecipeContext(checkboxCard)

export const CheckboxCardRoot = withProvider(Checkbox.Root, "root")
export type CheckboxCardRootProps = ComponentProps<typeof CheckboxCardRoot>

export const CheckboxCardRootProvider = withProvider(Checkbox.RootProvider, "root")
export type CheckboxCardRootProviderProps = ComponentProps<typeof CheckboxCardRootProvider>

export const CheckboxCardControl = withContext(ark.div, "control")
export type CheckboxCardControlProps = ComponentProps<typeof CheckboxCardControl>

export const CheckboxCardContent = withContext(ark.div, "content")
export type CheckboxCardContentProps = ComponentProps<typeof CheckboxCardContent>

export const CheckboxCardLabel = withContext(Checkbox.Label, "label")
export type CheckboxCardLabelProps = ComponentProps<typeof CheckboxCardLabel>

export const CheckboxCardDescription = withContext(ark.div, "description")
export type CheckboxCardDescriptionProps = ComponentProps<typeof CheckboxCardDescription>

const CheckboxCardMark = defineComponent({
  name: "CheckboxCardMark",
  setup() {
    const { api } = Checkbox.useContext()!
    return () => {
      const { checked, indeterminate, disabled } = api.value
      return h(
        "svg",
        {
          viewBox: "0 0 24 24",
          fill: "none",
          stroke: "currentColor",
          "stroke-width": "3px",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
          "aria-hidden": "true",
          "data-state": indeterminate ? "indeterminate" : checked ? "checked" : "unchecked",
          "data-disabled": dataAttr(disabled),
        },
        indeterminate
          ? h("path", { d: "M5 12h14" })
          : checked
            ? h("polyline", { points: "20 6 9 17 4 12" })
            : undefined,
      )
    }
  },
})

export const CheckboxCardIndicator = withContext(CheckboxCardMark, "indicator")
export type CheckboxCardIndicatorProps = ComponentProps<typeof CheckboxCardIndicator>

export const CheckboxCardAddon = withContext(ark.div, "addon")
export type CheckboxCardAddonProps = ComponentProps<typeof CheckboxCardAddon>

export const CheckboxCardHiddenInput = Checkbox.HiddenInput
export type CheckboxCardHiddenInputProps = ComponentProps<typeof CheckboxCardHiddenInput>

export const CheckboxCardContext = Checkbox.Context
export type CheckboxCardContextProps = ComponentProps<typeof CheckboxCardContext>

export const useCheckboxCard = Checkbox.useMachine
export const useCheckboxCardContext = Checkbox.useContext
export type UseCheckboxCardProps = NonNullable<Parameters<typeof useCheckboxCard>[0]>
export type UseCheckboxCardReturn = ReturnType<typeof useCheckboxCard>
