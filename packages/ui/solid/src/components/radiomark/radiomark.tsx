import { dataAttr } from "@zag-js/dom-query"
import type { ComponentProps } from "@solidjs/web"
import { omit, Show } from "solid-js"
import { radiomark } from "@isbatak/panda-ds/recipes"
import { styled } from "@isbatak/solid-ui/jsx"

const StyledRadiomark = styled("span", radiomark)

export interface RadiomarkProps extends ComponentProps<typeof StyledRadiomark> {
  checked?: boolean | undefined
  disabled?: boolean | undefined
}

export function Radiomark(props: RadiomarkProps) {
  const rest = omit(props, "checked", "disabled")
  return (
    <StyledRadiomark
      data-state={props.checked ? "checked" : "unchecked"}
      data-disabled={dataAttr(props.disabled)}
      {...rest}
    >
      <Show when={props.checked}>
        <span class="dot" />
      </Show>
    </StyledRadiomark>
  )
}
