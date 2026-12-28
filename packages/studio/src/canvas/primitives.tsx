import { createSlotRecipeContext, styled } from "@isbatak/panda-ds/jsx"
import { alert, card, input, kbd } from "@isbatak/panda-ds/recipes"

/**
 * Minimal styled components for recipes that don't have a component in `@isbatak/react-ui` yet, so the studio can
 * preview and edit them too.
 */

const cardContext = createSlotRecipeContext(card)
export const Card = {
  Root: cardContext.withProvider("div", "root"),
  Header: cardContext.withContext("div", "header"),
  Body: cardContext.withContext("div", "body"),
  Footer: cardContext.withContext("div", "footer"),
  Title: cardContext.withContext("h3", "title"),
  Description: cardContext.withContext("p", "description"),
}

const alertContext = createSlotRecipeContext(alert)
export const Alert = {
  Root: alertContext.withProvider("div", "root"),
  Indicator: alertContext.withContext("span", "indicator"),
  Content: alertContext.withContext("div", "content"),
  Title: alertContext.withContext("div", "title"),
  Description: alertContext.withContext("div", "description"),
}

export const Input = styled("input", input)

export const Kbd = styled("kbd", kbd)

export function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

export function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  )
}
