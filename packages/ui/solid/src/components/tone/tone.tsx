import { ark } from "@isbatak/ark-kit/solid"
import { tone } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import type { ComponentProps } from "@solidjs/web"
import { createContext, omit, Show, useContext, children } from "solid-js"

import { Icon } from "../icon/icon"
import type { ToneType } from "./detect-tone"

const ToneContext = createContext<() => ToneType>(() => "neutral" as ToneType)

const { withProvider, withContext, PropsProvider } = createSlotRecipeContext(tone)

const StyledToneRoot = withProvider(ark.span, "root")
export type ToneRootProps = ComponentProps<typeof StyledToneRoot>

export function ToneRoot(props: ToneRootProps) {
  const value = () => (typeof props.tone === "string" ? props.tone : "neutral") as ToneType
  return (
    <ToneContext value={value}>
      <StyledToneRoot data-tone={value()} {...props} />
    </ToneContext>
  )
}

export const TonePropsProvider = PropsProvider

export function useToneContext() {
  return useContext(ToneContext)
}

const StyledToneIndicator = withContext(ark.span, "indicator")
export type ToneIndicatorProps = ComponentProps<typeof StyledToneIndicator>

export function ToneIndicator(props: ToneIndicatorProps) {
  const value = useContext(ToneContext)
  const rest = omit(props, "children")
  const content = children(() => props.children)
  return (
    <StyledToneIndicator data-tone={value()} {...rest}>
      <Show
        when={content()}
        fallback={
          <Show when={value() !== "neutral"} fallback={<svg aria-hidden="true" />}>
            <Icon name={value() === "positive" ? "caret-up-filled" : "caret-down-filled"} />
          </Show>
        }
      >
        {content()}
      </Show>
    </StyledToneIndicator>
  )
}
