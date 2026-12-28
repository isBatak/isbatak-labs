import { createParts, definePrimitive, locale, LocaleProvider } from "@isbatak/ark-kit/solid"
import type { ComponentProps } from "@solidjs/web"
import { createComponent, merge } from "solid-js"
import { anatomy, props } from "../core"
import { connect, machine } from "../machine"

const parts = createParts(
  definePrimitive({ anatomy, machine, connect, props }),
  {
    root: "div",
    stage: "div",
    preview: "div",
    resizer: "div",
    content: "div",
    toolbar: "div",
    trigger: "button",
    themeTrigger: "button",
    dirTrigger: "button",
    copyTrigger: "button",
  },
  [locale],
)

export const CodePreviewRoot = parts.Root
export type CodePreviewRootProps = ComponentProps<typeof CodePreviewRoot>

export const CodePreviewRootProvider = parts.RootProvider
export type CodePreviewRootProviderProps = ComponentProps<typeof CodePreviewRootProvider>

export const CodePreviewStage = parts.Stage
export type CodePreviewStageProps = ComponentProps<typeof CodePreviewStage>

/** Wraps its children in a `LocaleProvider`, so `DirTrigger` flips the components inside it to right-to-left. */
export function CodePreviewPreview(props: CodePreviewPreviewProps) {
  return createComponent(
    parts.Preview,
    merge(props, {
      get children() {
        const { api } = parts.useContext()!
        return createComponent(LocaleProvider, {
          get locale() {
            return api().previewLocale
          },
          get children() {
            return props.children
          },
        })
      },
    }),
  )
}
export type CodePreviewPreviewProps = Omit<ComponentProps<typeof parts.Preview>, "asChild" | "render">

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
export type UseCodePreviewProps = NonNullable<Parameters<typeof useCodePreview>[0]>
export type UseCodePreviewReturn = ReturnType<typeof useCodePreview>

export const useCodePreviewContext = parts.useContext
