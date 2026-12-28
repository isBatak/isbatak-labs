import { createParts, environment, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/progress"
import { progressCircle } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

const Progress = createParts(
  machine,
  { root: "div", label: "span", circle: "svg", circleTrack: "circle", circleRange: "circle", valueText: "span" },
  [locale, environment],
)

const PercentText = defineComponent({
  name: "PercentText",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = Progress.useContext()!
    return () =>
      h(Progress.ValueText as Component, attrs, {
        ...slots,
        default: () => slots.default?.() ?? api.value.percentAsString,
      })
  },
}) as unknown as typeof Progress.ValueText

const { withProvider, withContext, PropsProvider } = createSlotRecipeContext(progressCircle)

export const ProgressCircleRoot = withProvider(Progress.Root, "root")
export type ProgressCircleRootProps = ComponentProps<typeof ProgressCircleRoot>

export const ProgressCircleRootProvider = withProvider(Progress.RootProvider, "root")
export type ProgressCircleRootProviderProps = ComponentProps<typeof ProgressCircleRootProvider>

export const ProgressCirclePropsProvider = PropsProvider

export const ProgressCircleLabel = withContext(Progress.Label, "label")
export type ProgressCircleLabelProps = ComponentProps<typeof ProgressCircleLabel>

export const ProgressCircleCircle = withContext(Progress.Circle, "circle")
export type ProgressCircleCircleProps = ComponentProps<typeof ProgressCircleCircle>

export const ProgressCircleTrack = withContext(Progress.CircleTrack, "circleTrack")
export type ProgressCircleTrackProps = ComponentProps<typeof ProgressCircleTrack>

export const ProgressCircleRange = withContext(Progress.CircleRange, "circleRange")
export type ProgressCircleRangeProps = ComponentProps<typeof ProgressCircleRange>

export const ProgressCircleValueText = withContext(PercentText, "valueText")
export type ProgressCircleValueTextProps = ComponentProps<typeof ProgressCircleValueText>

export const ProgressCircleContext = Progress.Context
export type ProgressCircleContextProps = ComponentProps<typeof Progress.Context>

export const useProgressCircle = Progress.useMachine
export const useProgressCircleContext = Progress.useContext
export type UseProgressCircleReturn = ReturnType<typeof useProgressCircle>
