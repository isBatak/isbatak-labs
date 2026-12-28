import { dataAttr } from "@zag-js/dom-query"
import type { ComponentProps } from "@solidjs/web"
import { Match, omit, Switch } from "solid-js"
import { type CheckmarkVariantProps, checkmark } from "@isbatak/panda-ds/recipes"

export interface CheckmarkProps extends ComponentProps<"svg">, CheckmarkVariantProps {
  checked?: boolean | undefined
  indeterminate?: boolean | undefined
  disabled?: boolean | undefined
}

export function Checkmark(props: CheckmarkProps) {
  const rest = omit(props, "checked", "indeterminate", "disabled", "class", ...checkmark.variantKeys)
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="3px"
      stroke-linecap="round"
      stroke-linejoin="round"
      data-state={props.indeterminate ? "indeterminate" : props.checked ? "checked" : "unchecked"}
      data-disabled={dataAttr(props.disabled)}
      {...rest}
      class={[checkmark(checkmark.splitVariantProps(props)[0]), props.class]}
    >
      <Switch>
        <Match when={props.indeterminate}>
          <path d="M5 12h14" />
        </Match>
        <Match when={props.checked}>
          <polyline points="20 6 9 17 4 12" />
        </Match>
      </Switch>
    </svg>
  )
}
