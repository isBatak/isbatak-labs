import { createParts, environment, field, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/number-input"
import type { ComponentProps } from "@solidjs/web"
import { omit } from "solid-js"

export const NumberInput = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    input: "input",
    valueText: "span",
    incrementTrigger: "button",
    decrementTrigger: "button",
    scrubber: "div",
    scrubberCursor: "div",
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, input: ids.control }) })],
)

export function NumberInputValue(props: ComponentProps<typeof NumberInput.ValueText>) {
  const { api } = NumberInput.useContext()!
  const rest = omit(props, "children")
  return <NumberInput.ValueText {...rest}>{props.children ?? api().formattedValue}</NumberInput.ValueText>
}

export function NumberInputScrubArea(props: ComponentProps<typeof NumberInput.Scrubber>) {
  const rest = omit(props, "children")
  return (
    <NumberInput.Scrubber {...rest}>
      {props.children}
      <NumberInput.ScrubberCursor>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" stroke="white" aria-hidden="true">
          <path d="M0.5 8 4 4.5v2.5h8V4.5L15.5 8 12 11.5V9H4v2.5Z" />
        </svg>
      </NumberInput.ScrubberCursor>
    </NumberInput.Scrubber>
  )
}
