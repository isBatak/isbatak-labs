import { createParts, eachCollapsible, environment, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/accordion"
import type { ComponentProps } from "@solidjs/web"
import { omit } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { accordion } from "@isbatak/panda-ds/recipes"

import { Icon } from "../icon/icon"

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

export function AccordionItemIndicator(props: AccordionItemIndicatorProps) {
  const rest = omit(props, "children")
  return (
    <StyledAccordionItemIndicator {...rest}>
      {props.children ?? <Icon name="chevron-down" />}
    </StyledAccordionItemIndicator>
  )
}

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
