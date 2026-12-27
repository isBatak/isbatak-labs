import { createParts, environment, locale, mount } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/collapsible"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { collapsible } from "@isbatak/panda-ds/recipes"
import { Icon } from "../icon"

const Collapsible = createParts(machine, { root: "div", trigger: "button", content: "div", indicator: "span" }, [
  locale,
  environment,
  mount({ part: "content", visible: (api) => api.visible }),
])

const { withProvider, withContext } = createSlotRecipeContext(collapsible)

export const CollapsibleRoot = withProvider(Collapsible.Root, "root")
export type CollapsibleRootProps = ComponentProps<typeof CollapsibleRoot>

export const CollapsibleRootProvider = withProvider(Collapsible.RootProvider, "root")
export type CollapsibleRootProviderProps = ComponentProps<typeof CollapsibleRootProvider>

export const CollapsibleTrigger = withContext(Collapsible.Trigger, "trigger")
export type CollapsibleTriggerProps = ComponentProps<typeof CollapsibleTrigger>

export const CollapsibleContent = withContext(Collapsible.Content, "content")
export type CollapsibleContentProps = ComponentProps<typeof CollapsibleContent>

const StyledCollapsibleIndicator = withContext(Collapsible.Indicator, "indicator")
export type CollapsibleIndicatorProps = ComponentProps<typeof StyledCollapsibleIndicator>

export const CollapsibleIndicator = defineComponent({
  name: "CollapsibleIndicator",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(StyledCollapsibleIndicator as Component, attrs, () => slots.default?.() ?? h(Icon, { name: "chevron-down" }))
  },
}) as unknown as typeof StyledCollapsibleIndicator

export const CollapsibleContext = Collapsible.Context
export type CollapsibleContextProps = ComponentProps<typeof Collapsible.Context>

export const useCollapsible = Collapsible.useMachine
export const useCollapsibleContext = Collapsible.useContext
export type UseCollapsibleReturn = ReturnType<typeof useCollapsible>
