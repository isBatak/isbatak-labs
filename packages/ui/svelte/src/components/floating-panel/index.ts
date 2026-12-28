export {
  FloatingPanelRoot,
  FloatingPanelRootProvider,
  FloatingPanelTrigger,
  FloatingPanelPositioner,
  FloatingPanelContent,
  FloatingPanelDragTrigger,
  FloatingPanelHeader,
  FloatingPanelTitle,
  FloatingPanelControl,
  FloatingPanelStageTrigger,
  FloatingPanelCloseTrigger,
  FloatingPanelBody,
  FloatingPanelResizeTrigger,
  FloatingPanelContext,
} from "./floating-panel"

export type {
  FloatingPanelRootProps,
  FloatingPanelRootProviderProps,
  FloatingPanelTriggerProps,
  FloatingPanelPositionerProps,
  FloatingPanelContentProps,
  FloatingPanelDragTriggerProps,
  FloatingPanelHeaderProps,
  FloatingPanelTitleProps,
  FloatingPanelControlProps,
  FloatingPanelStageTriggerProps,
  FloatingPanelCloseTriggerProps,
  FloatingPanelBodyProps,
  FloatingPanelResizeTriggerProps,
  FloatingPanelContextProps,
} from "./floating-panel"

export { useFloatingPanel, useFloatingPanelContext } from "./floating-panel"
export type { UseFloatingPanelProps, UseFloatingPanelReturn } from "./floating-panel"
export type {
  OpenChangeDetails as FloatingPanelOpenChangeDetails,
  PositionChangeDetails as FloatingPanelPositionChangeDetails,
  SizeChangeDetails as FloatingPanelSizeChangeDetails,
  StageChangeDetails as FloatingPanelStageChangeDetails,
} from "@zag-js/floating-panel"

export * as FloatingPanel from "./namespace"
