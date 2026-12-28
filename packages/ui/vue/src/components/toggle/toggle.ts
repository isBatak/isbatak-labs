import { createParts, environment, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/toggle"
import { styled } from "@isbatak/vue-ui/jsx"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

const Toggle = createParts(machine, { root: "button", indicator: "span" }, [locale, environment])

export const ToggleRoot = styled(Toggle.Root)
export type ToggleRootProps = ComponentProps<typeof ToggleRoot>

const ToggleStateContent = defineComponent({
  name: "ToggleStateContent",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Toggle.useContext()!
    return () =>
      h(Toggle.Indicator as Component, attrs, () => (api.value.pressed ? slots.default?.() : slots.fallback?.()))
  },
}) as unknown as typeof Toggle.Indicator

export const ToggleIndicator = styled(ToggleStateContent)
export type ToggleIndicatorProps = ComponentProps<typeof ToggleIndicator>

export const ToggleContext = Toggle.Context

export const useToggle = Toggle.useMachine
export const useToggleContext = Toggle.useContext
export type UseToggleReturn = ReturnType<typeof useToggle>
