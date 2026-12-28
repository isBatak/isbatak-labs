import type { ComponentProps } from "svelte"
import { Progress } from "./progress-parts"

export { default as ProgressRoot, type ProgressRootProps } from "./progress-root.svelte"
export { default as ProgressRootProvider, type ProgressRootProviderProps } from "./progress-root-provider.svelte"
export { default as ProgressLabel, type ProgressLabelProps } from "./progress-label.svelte"
export { default as ProgressTrack, type ProgressTrackProps } from "./progress-track.svelte"
export { default as ProgressRange, type ProgressRangeProps } from "./progress-range.svelte"
export { default as ProgressValueText, type ProgressValueTextProps } from "./progress-value-text.svelte"

export const ProgressContext = Progress.Context
export type ProgressContextProps = ComponentProps<typeof Progress.Context>

export const useProgress = Progress.useMachine
export const useProgressContext = Progress.useContext
export type UseProgressReturn = ReturnType<typeof useProgress>
