import { createParts, eachCollapsible, environment, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/accordion"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { accordion } from "@isbatak/panda-ds/recipes"
import { Icon } from "../icon"

const Accordion = createParts(
  machine,
  {
    root: "div",
    item: { tag: "div", scope: true },
    itemHeader: { tag: "h3", from: "item" },
    itemTrigger: { tag: "button", from: "item" },
    itemContent: { tag: "div", from: "item" },
    itemIndicator: { tag: "div", from: "item" },
  },
  [
    locale,
    environment,
    eachCollapsible({
      item: "item",
      content: "itemContent",
      controls: ["itemTrigger"],
      open: (api, item) => api.getItemState(item).expanded,
    }),
  ],
)

const { withProvider, withContext } = createSlotRecipeContext(accordion)

export const AccordionRoot = withProvider(Accordion.Root, "root")
export type AccordionRootProps = ComponentProps<typeof AccordionRoot>

export const AccordionItem = withContext(Accordion.Item, "item")
export type AccordionItemProps = ComponentProps<typeof AccordionItem>

export const AccordionItemTrigger = withContext(Accordion.ItemTrigger, "itemTrigger")
export type AccordionItemTriggerProps = ComponentProps<typeof AccordionItemTrigger>

export const AccordionItemContent = withContext(Accordion.ItemContent, "itemContent")
export type AccordionItemContentProps = ComponentProps<typeof AccordionItemContent>

const StyledAccordionItemIndicator = withContext(Accordion.ItemIndicator, "itemIndicator")
export type AccordionItemIndicatorProps = ComponentProps<typeof StyledAccordionItemIndicator>

export const AccordionItemIndicator = defineComponent({
  name: "AccordionItemIndicator",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(StyledAccordionItemIndicator as Component, attrs, () => slots.default?.() ?? h(Icon, { name: "chevron-down" }))
  },
}) as unknown as typeof StyledAccordionItemIndicator

export const AccordionItemBody = withContext("div", "itemBody")
export type AccordionItemBodyProps = ComponentProps<typeof AccordionItemBody>

export const AccordionContext = Accordion.Context
export type AccordionContextProps = ComponentProps<typeof Accordion.Context>

export const AccordionItemContext = Accordion.ItemContext
export type AccordionItemContextProps = ComponentProps<typeof Accordion.ItemContext>

export const useAccordionItemContext = Accordion.useItemContext
export const useAccordion = Accordion.useMachine
export const useAccordionContext = Accordion.useContext
export type UseAccordionProps = NonNullable<Parameters<typeof useAccordion>[0]>
export type UseAccordionReturn = ReturnType<typeof useAccordion>
