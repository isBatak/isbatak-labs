import type { ComponentProps } from "svelte"
import { ProgressCircle } from "./progress-circle-parts"

export { default as ProgressCircleRoot, type ProgressCircleRootProps } from "./progress-circle-root.svelte"
export {
  default as ProgressCircleRootProvider,
  type ProgressCircleRootProviderProps,
} from "./progress-circle-root-provider.svelte"
export { default as ProgressCircleLabel, type ProgressCircleLabelProps } from "./progress-circle-label.svelte"
export { default as ProgressCircleCircle, type ProgressCircleCircleProps } from "./progress-circle-circle.svelte"
export { default as ProgressCircleTrack, type ProgressCircleTrackProps } from "./progress-circle-track.svelte"
export { default as ProgressCircleRange, type ProgressCircleRangeProps } from "./progress-circle-range.svelte"
export {
  default as ProgressCircleValueText,
  type ProgressCircleValueTextProps,
} from "./progress-circle-value-text.svelte"

export const ProgressCircleContext = ProgressCircle.Context
export type ProgressCircleContextProps = ComponentProps<typeof ProgressCircle.Context>

export const useProgressCircle = ProgressCircle.useMachine
export const useProgressCircleContext = ProgressCircle.useContext
export type UseProgressCircleReturn = ReturnType<typeof useProgressCircle>
