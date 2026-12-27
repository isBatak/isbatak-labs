export {
  SplitterRoot,
  SplitterRootProvider,
  SplitterPanel,
  SplitterResizeTrigger,
  SplitterResizeTriggerSeparator,
  SplitterResizeTriggerIndicator,
  SplitterContext,
} from "./splitter"

export type {
  SplitterRootProps,
  SplitterRootProviderProps,
  SplitterPanelProps,
  SplitterResizeTriggerProps,
  SplitterResizeTriggerSeparatorProps,
  SplitterResizeTriggerIndicatorProps,
  SplitterContextProps,
} from "./splitter"

export { useSplitter, useSplitterContext } from "./splitter"
export type { UseSplitterProps, UseSplitterReturn } from "./splitter"
export type {
  ExpandCollapseDetails as SplitterExpandCollapseDetails,
  PanelData as SplitterPanelData,
  ResizeDetails as SplitterResizeDetails,
  ResizeEndDetails as SplitterResizeEndDetails,
} from "@zag-js/splitter"

export * as Splitter from "./namespace"
