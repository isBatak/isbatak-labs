import { createParts, environment, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/progress"
import { progress } from "@isbatak/panda-ds/recipes"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { type Component, defineComponent, h } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

const Progress = createParts(machine, { root: "div", label: "span", track: "div", range: "div", valueText: "span" }, [
  locale,
  environment,
])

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

const { withProvider, withContext, PropsProvider } = createSlotRecipeContext(progress)

export const ProgressRoot = withProvider(Progress.Root, "root")
export type ProgressRootProps = ComponentProps<typeof ProgressRoot>

export const ProgressRootProvider = withProvider(Progress.RootProvider, "root")
export type ProgressRootProviderProps = ComponentProps<typeof ProgressRootProvider>

export const ProgressPropsProvider = PropsProvider

export const ProgressLabel = withContext(Progress.Label, "label")
export type ProgressLabelProps = ComponentProps<typeof ProgressLabel>

export const ProgressTrack = withContext(Progress.Track, "track")
export type ProgressTrackProps = ComponentProps<typeof ProgressTrack>

export const ProgressRange = withContext(Progress.Range, "range")
export type ProgressRangeProps = ComponentProps<typeof ProgressRange>

export const ProgressValueText = withContext(PercentText, "valueText")
export type ProgressValueTextProps = ComponentProps<typeof ProgressValueText>

export const ProgressContext = Progress.Context
export type ProgressContextProps = ComponentProps<typeof Progress.Context>

export const useProgress = Progress.useMachine
export const useProgressContext = Progress.useContext
export type UseProgressReturn = ReturnType<typeof useProgress>
