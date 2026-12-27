import { ark, type HTMLArkProps } from "@isbatak/ark-kit/solid"
import { dataAttr } from "@zag-js/dom-query"
import { createRecipeContext } from "@isbatak/solid-ui/jsx"
import { button } from "@isbatak/panda-ds/recipes"
import type { ComponentProps, JSX } from "@solidjs/web"
import { type Component, omit, Show } from "solid-js"

import { Loader } from "../loader"

const { withContext, PropsProvider } = createRecipeContext(button)

const StyledButton = withContext(ark.button as Component<HTMLArkProps<"button">>)

export interface ButtonLoadingProps {
  loading?: boolean | undefined
  loadingText?: JSX.Element | undefined
  spinner?: JSX.Element | undefined
  spinnerPlacement?: "start" | "end" | undefined
}

export interface ButtonProps extends ComponentProps<typeof StyledButton>, ButtonLoadingProps {
  /**
   * Use `aria-disabled` instead of the native `disabled` attribute, so the button stays focusable and announced while
   * disabled. Clicks are blocked while it's disabled.
   * @default false
   */
  accessibleWhenDisabled?: boolean | undefined
}

const blockClick = (event: MouseEvent) => {
  event.preventDefault()
  event.stopPropagation()
}

export function Button(props: ButtonProps) {
  const rest = omit(
    props,
    "loading",
    "loadingText",
    "spinner",
    "spinnerPlacement",
    "accessibleWhenDisabled",
    "disabled",
    "onClick",
    "children",
  )
  const disabled = () => Boolean(props.loading || props.disabled)
  const accessiblyDisabled = () => Boolean(props.accessibleWhenDisabled && disabled())
  return (
    <StyledButton
      type="button"
      {...rest}
      data-loading={dataAttr(props.loading)}
      data-disabled={dataAttr(disabled())}
      disabled={props.accessibleWhenDisabled ? undefined : disabled()}
      aria-disabled={accessiblyDisabled() ? "true" : undefined}
      onClick={accessiblyDisabled() ? blockClick : props.onClick}
    >
      <Show when={!rest.asChild && props.loading} fallback={props.children}>
        <Loader spinner={props.spinner} text={props.loadingText} spinnerPlacement={props.spinnerPlacement}>
          {props.children}
        </Loader>
      </Show>
    </StyledButton>
  )
}

export const ButtonPropsProvider = PropsProvider
