import type { ComponentProps } from "svelte"
import { Accordion } from "./accordion-parts"

export { default as AccordionRoot, type AccordionRootProps } from "./accordion-root.svelte"
export { default as AccordionItem, type AccordionItemProps } from "./accordion-item.svelte"
export { default as AccordionItemTrigger, type AccordionItemTriggerProps } from "./accordion-item-trigger.svelte"
export { default as AccordionItemContent, type AccordionItemContentProps } from "./accordion-item-content.svelte"
export { default as AccordionItemIndicator, type AccordionItemIndicatorProps } from "./accordion-item-indicator.svelte"
export { default as AccordionItemBody, type AccordionItemBodyProps } from "./accordion-item-body.svelte"

export const AccordionContext = Accordion.Context
export type AccordionContextProps = ComponentProps<typeof Accordion.Context>

export const AccordionItemContext = Accordion.ItemContext
export type AccordionItemContextProps = ComponentProps<typeof Accordion.ItemContext>
export const useAccordionItemContext = Accordion.useItemContext

export const useAccordion = Accordion.useMachine
export const useAccordionContext = Accordion.useContext
export type UseAccordionProps = Exclude<Parameters<typeof useAccordion>[0], () => unknown>
export type UseAccordionReturn = ReturnType<typeof useAccordion>
