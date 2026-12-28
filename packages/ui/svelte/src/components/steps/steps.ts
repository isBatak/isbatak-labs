import type { ComponentProps } from "svelte"
import { Steps } from "./steps-parts"

export { default as StepsRoot, type StepsRootProps } from "./steps-root.svelte"
export { default as StepsRootProvider, type StepsRootProviderProps } from "./steps-root-provider.svelte"
export { default as StepsList, type StepsListProps } from "./steps-list.svelte"
export { default as StepsItem, type StepsItemProps } from "./steps-item.svelte"
export { default as StepsTrigger, type StepsTriggerProps } from "./steps-trigger.svelte"
export { default as StepsIndicator, type StepsIndicatorProps } from "./steps-indicator.svelte"
export { default as StepsStatus, type StepsStatusProps } from "./steps-status.svelte"
export { default as StepsNumber, type StepsNumberProps } from "./steps-number.svelte"
export { default as StepsSeparator, type StepsSeparatorProps } from "./steps-separator.svelte"
export { default as StepsTitle, type StepsTitleProps } from "./steps-title.svelte"
export { default as StepsDescription, type StepsDescriptionProps } from "./steps-description.svelte"
export { default as StepsContent, type StepsContentProps } from "./steps-content.svelte"
export { default as StepsCompletedContent, type StepsCompletedContentProps } from "./steps-completed-content.svelte"
export { default as StepsPrevTrigger, type StepsPrevTriggerProps } from "./steps-prev-trigger.svelte"
export { default as StepsNextTrigger, type StepsNextTriggerProps } from "./steps-next-trigger.svelte"
export { default as StepsProgress, type StepsProgressProps } from "./steps-progress.svelte"

export const StepsContext = Steps.Context
export type StepsContextProps = ComponentProps<typeof Steps.Context>

export const StepsItemContext = Steps.ItemContext
export type StepsItemContextProps = ComponentProps<typeof Steps.ItemContext>
export const useStepsItemContext = Steps.useItemContext

export const useSteps = Steps.useMachine
export const useStepsContext = Steps.useContext
export type UseStepsProps = Exclude<Parameters<typeof useSteps>[0], () => unknown>
export type UseStepsReturn = ReturnType<typeof useSteps>
