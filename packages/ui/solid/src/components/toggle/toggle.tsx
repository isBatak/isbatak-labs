import { omit, Show } from "solid-js"
import { createParts, environment, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/toggle"
import { styled } from "@isbatak/solid-ui/jsx"
import type { ComponentProps, JSX } from "@solidjs/web"

const Toggle = createParts(machine, { root: "button", indicator: "span" }, [locale, environment])

export const ToggleRoot = styled(Toggle.Root)
export type ToggleRootProps = ComponentProps<typeof ToggleRoot>

interface ToggleStateContentProps extends ComponentProps<typeof Toggle.Indicator> {
  fallback?: JSX.Element | undefined
}

function ToggleStateContent(props: ToggleStateContentProps) {
  const { api } = Toggle.useContext()!
  const rest = omit(props, "children", "fallback")
  return (
    <Toggle.Indicator {...rest}>
      <Show when={api().pressed} fallback={props.fallback}>
        {props.children}
      </Show>
    </Toggle.Indicator>
  )
}

export const ToggleIndicator = styled(ToggleStateContent)
export type ToggleIndicatorProps = ComponentProps<typeof ToggleIndicator>

export const ToggleContext = Toggle.Context

export const useToggle = Toggle.useMachine
export const useToggleContext = Toggle.useContext
export type UseToggleReturn = ReturnType<typeof useToggle>
