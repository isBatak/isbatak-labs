export {
  StepsRoot,
  StepsRootProvider,
  StepsList,
  StepsItem,
  StepsTrigger,
  StepsIndicator,
  StepsStatus,
  StepsNumber,
  StepsSeparator,
  StepsTitle,
  StepsDescription,
  StepsContent,
  StepsCompletedContent,
  StepsPrevTrigger,
  StepsNextTrigger,
  StepsProgress,
  StepsContext,
  StepsItemContext,
} from "./steps"

export type {
  StepsRootProps,
  StepsRootProviderProps,
  StepsListProps,
  StepsItemProps,
  StepsTriggerProps,
  StepsIndicatorProps,
  StepsStatusProps,
  StepsNumberProps,
  StepsSeparatorProps,
  StepsTitleProps,
  StepsDescriptionProps,
  StepsContentProps,
  StepsCompletedContentProps,
  StepsPrevTriggerProps,
  StepsNextTriggerProps,
  StepsProgressProps,
  StepsContextProps,
  StepsItemContextProps,
} from "./steps"

export { useSteps, useStepsContext, useStepsItemContext } from "./steps"
export type { UseStepsProps, UseStepsReturn } from "./steps"
export type {
  StepItem,
  ValueChangeDetails as StepsValueChangeDetails,
  CompleteDetails as StepsCompleteDetails,
  NavigationBlockedDetails as StepsNavigationBlockedDetails,
} from "@zag-js/steps"

export * as Steps from "./namespace"
