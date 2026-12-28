import type { ComponentProps } from "svelte"
import { Splitter } from "./splitter-parts"

export { default as SplitterRoot, type SplitterRootProps } from "./splitter-root.svelte"
export { default as SplitterRootProvider, type SplitterRootProviderProps } from "./splitter-root-provider.svelte"
export { default as SplitterPanel, type SplitterPanelProps } from "./splitter-panel.svelte"
export { default as SplitterResizeTrigger, type SplitterResizeTriggerProps } from "./splitter-resize-trigger.svelte"
export {
  default as SplitterResizeTriggerSeparator,
  type SplitterResizeTriggerSeparatorProps,
} from "./splitter-resize-trigger-separator.svelte"
export {
  default as SplitterResizeTriggerIndicator,
  type SplitterResizeTriggerIndicatorProps,
} from "./splitter-resize-trigger-indicator.svelte"

export const SplitterContext = Splitter.Context
export type SplitterContextProps = ComponentProps<typeof Splitter.Context>

export const useSplitter = Splitter.useMachine
export const useSplitterContext = Splitter.useContext
export type UseSplitterProps = Exclude<Parameters<typeof useSplitter>[0], () => unknown>
export type UseSplitterReturn = ReturnType<typeof useSplitter>
