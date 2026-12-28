import { AbsoluteCenter, styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps, JSX } from "@solidjs/web"
import { children, Match, omit, Show, Switch } from "solid-js"

import { Spinner } from "../spinner"

const Contents = styled("span", { base: { display: "contents" } })

const HiddenContents = styled("span", { base: { display: "contents", visibility: "hidden" } })

const SpinnerSlot = styled("span", { base: { display: "inline-flex" } })

export interface LoaderProps extends ComponentProps<typeof Contents> {
  visible?: boolean | undefined
  spinner?: JSX.Element | undefined
  spinnerPlacement?: "start" | "end" | undefined
  text?: JSX.Element | undefined
}

export function Loader(props: LoaderProps) {
  const rest = omit(props, "spinner", "spinnerPlacement", "children", "text", "visible")
  const text = children(() => props.text)
  const spinner = children(() =>
    props.spinner === undefined ? <Spinner size="inherit" borderWidth="0.125em" color="inherit" /> : props.spinner,
  )

  return (
    <Show when={props.visible ?? true} fallback={props.children}>
      <Switch fallback={<Contents {...rest}>{props.children}</Contents>}>
        <Match when={text()}>
          <Contents {...rest}>
            <Show when={props.spinnerPlacement !== "end"}>
              <SpinnerSlot data-icon-start="" aria-hidden="true">
                {spinner()}
              </SpinnerSlot>
            </Show>
            {text()}
            <Show when={props.spinnerPlacement === "end"}>
              <SpinnerSlot data-icon-end="" aria-hidden="true">
                {spinner()}
              </SpinnerSlot>
            </Show>
          </Contents>
        </Match>
        <Match when={spinner()}>
          <Contents {...rest}>
            <AbsoluteCenter as="span" display="inline-flex">
              {spinner()}
            </AbsoluteCenter>
            <HiddenContents>{props.children}</HiddenContents>
          </Contents>
        </Match>
      </Switch>
    </Show>
  )
}
