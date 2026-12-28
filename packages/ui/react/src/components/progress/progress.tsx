"use client"

import { createParts, environment, locale } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/progress"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { progress } from "@isbatak/panda-ds/recipes"
import type { ComponentProps } from "react"

const Progress = createParts(machine, { root: "div", label: "span", track: "div", range: "div", valueText: "span" }, [
  locale,
  environment,
])

function PercentText({ children, ...props }: ComponentProps<typeof Progress.ValueText>) {
  return (
    <Progress.ValueText {...props}>
      {children || <Progress.Context>{(api) => api.percentAsString}</Progress.Context>}
    </Progress.ValueText>
  )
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

export const useProgress = Progress.useMachine
export const useProgressContext = Progress.useContext
export type UseProgressReturn = ReturnType<typeof useProgress>
export type ProgressContextProps = ComponentProps<typeof ProgressContext>
