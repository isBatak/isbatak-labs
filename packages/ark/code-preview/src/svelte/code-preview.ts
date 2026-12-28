import type { ComponentProps } from "svelte"
import { parts } from "./code-preview-parts.js"

export const CodePreviewRoot = parts.Root
export type CodePreviewRootProps = ComponentProps<typeof CodePreviewRoot>

export const CodePreviewRootProvider = parts.RootProvider
export type CodePreviewRootProviderProps = ComponentProps<typeof CodePreviewRootProvider>

export const CodePreviewStage = parts.Stage
export type CodePreviewStageProps = ComponentProps<typeof CodePreviewStage>

/** Wraps its children in a `LocaleProvider`, so `DirTrigger` flips the components inside it to right-to-left. */
export { default as CodePreviewPreview, type CodePreviewPreviewProps } from "./code-preview-preview.svelte"

export const CodePreviewResizer = parts.Resizer
export type CodePreviewResizerProps = ComponentProps<typeof CodePreviewResizer>

export const CodePreviewContent = parts.Content
export type CodePreviewContentProps = ComponentProps<typeof CodePreviewContent>

export const CodePreviewToolbar = parts.Toolbar
export type CodePreviewToolbarProps = ComponentProps<typeof CodePreviewToolbar>

export const CodePreviewTrigger = parts.Trigger
export type CodePreviewTriggerProps = ComponentProps<typeof CodePreviewTrigger>

export const CodePreviewThemeTrigger = parts.ThemeTrigger
export type CodePreviewThemeTriggerProps = ComponentProps<typeof CodePreviewThemeTrigger>

export const CodePreviewDirTrigger = parts.DirTrigger
export type CodePreviewDirTriggerProps = ComponentProps<typeof CodePreviewDirTrigger>

export const CodePreviewCopyTrigger = parts.CopyTrigger
export type CodePreviewCopyTriggerProps = ComponentProps<typeof CodePreviewCopyTrigger>

export const CodePreviewContext = parts.Context
export type CodePreviewContextProps = ComponentProps<typeof CodePreviewContext>

export const useCodePreview = parts.useMachine
export type UseCodePreviewProps = Exclude<Parameters<typeof useCodePreview>[0], () => unknown>
export type UseCodePreviewReturn = ReturnType<typeof useCodePreview>

export const useCodePreviewContext = parts.useContext
