import { createParts, environment, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/progress"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { progress } from "@isbatak/panda-ds/recipes"
import type { ComponentProps } from "@solidjs/web"

const Progress = createParts(machine, { root: "div", label: "span", track: "div", range: "div", valueText: "span" }, [
  locale,
  environment,
])

function PercentText(props: ComponentProps<typeof Progress.ValueText>) {
  const { api } = Progress.useContext()!
  return <Progress.ValueText {...props}>{props.children ?? api().percentAsString}</Progress.ValueText>
}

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
