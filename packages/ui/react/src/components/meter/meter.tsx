"use client"

import { createParts, environment, locale } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/meter"
import { type ComponentProps } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { meter } from "@isbatak/panda-ds/recipes"

const Meter = createParts(
  machine,
  {
    root: "div",
    label: "span",
    track: "div",
    indicator: "div",
    valueText: "span",
  },
  [locale, environment],
)

const { withProvider, withContext } = createSlotRecipeContext(meter)

export const MeterRoot = withProvider(Meter.Root, "root")
export type MeterRootProps = ComponentProps<typeof MeterRoot>

export const MeterRootProvider = withProvider(Meter.RootProvider, "root")
export type MeterRootProviderProps = ComponentProps<typeof MeterRootProvider>

export const MeterLabel = withContext(Meter.Label, "label")
export type MeterLabelProps = ComponentProps<typeof MeterLabel>

export const MeterTrack = withContext(Meter.Track, "track")
export type MeterTrackProps = ComponentProps<typeof MeterTrack>

export const MeterIndicator = withContext(Meter.Indicator, "indicator")
export type MeterIndicatorProps = ComponentProps<typeof MeterIndicator>

function DefaultValueText({ children, ...props }: ComponentProps<typeof Meter.ValueText>) {
  const { api } = Meter.useContext()!
  return <Meter.ValueText {...props}>{children ?? api.valueAsString}</Meter.ValueText>
}

export const MeterValueText = withContext(DefaultValueText, "valueText")
export type MeterValueTextProps = ComponentProps<typeof MeterValueText>

export const MeterContext = Meter.Context
export type MeterContextProps = ComponentProps<typeof MeterContext>

export const useMeter = Meter.useMachine
export const useMeterContext = Meter.useContext
export type UseMeterProps = NonNullable<Parameters<typeof useMeter>[0]>
export type UseMeterReturn = ReturnType<typeof useMeter>
