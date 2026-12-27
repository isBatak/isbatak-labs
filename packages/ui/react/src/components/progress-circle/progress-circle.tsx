"use client"

import { createParts, environment, locale } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/progress"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { progressCircle } from "@isbatak/panda-ds/recipes"
import type { ComponentProps } from "react"

const Progress = createParts(
  machine,
  {
    root: "div",
    label: "span",
    circle: "svg",
    circleTrack: "circle",
    circleRange: "circle",
    valueText: "span",
  },
  [locale, environment],
)

function PercentText({ children, ...props }: ComponentProps<typeof Progress.ValueText>) {
  return (
    <Progress.ValueText {...props}>
      {children || <Progress.Context>{(api) => api.percentAsString}</Progress.Context>}
    </Progress.ValueText>
  )
}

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

export const useProgressCircle = Progress.useMachine
export const useProgressCircleContext = Progress.useContext
export type UseProgressCircleReturn = ReturnType<typeof useProgressCircle>
export type ProgressCircleContextProps = ComponentProps<typeof ProgressCircleContext>
