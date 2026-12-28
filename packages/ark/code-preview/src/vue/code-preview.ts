import { createParts, definePrimitive, locale, LocaleProvider, type PartComponent } from "@isbatak/ark-kit/vue"
import { defineComponent, h } from "vue"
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
export type CodePreviewRootProps = InstanceType<typeof CodePreviewRoot>["$props"]

export const CodePreviewRootProvider = parts.RootProvider
export type CodePreviewRootProviderProps = InstanceType<typeof CodePreviewRootProvider>["$props"]

export const CodePreviewStage = parts.Stage
export type CodePreviewStageProps = InstanceType<typeof CodePreviewStage>["$props"]

/** Wraps its children in a `LocaleProvider`, so `DirTrigger` flips the components inside it to right-to-left. */
export const CodePreviewPreview = defineComponent({
  name: "CodePreviewPreview",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    const { api } = parts.useContext()!
    return () =>
      h(parts.Preview, attrs, {
        default: () => h(LocaleProvider, { locale: api.value.previewLocale }, slots),
      })
  },
}) as unknown as PartComponent<CodePreviewPreviewProps, { default?: () => any }>
export type CodePreviewPreviewProps = Omit<InstanceType<typeof parts.Preview>["$props"], "asChild">

export const CodePreviewResizer = parts.Resizer
export type CodePreviewResizerProps = InstanceType<typeof CodePreviewResizer>["$props"]

export const CodePreviewContent = parts.Content
export type CodePreviewContentProps = InstanceType<typeof CodePreviewContent>["$props"]

export const CodePreviewToolbar = parts.Toolbar
export type CodePreviewToolbarProps = InstanceType<typeof CodePreviewToolbar>["$props"]

export const CodePreviewTrigger = parts.Trigger
export type CodePreviewTriggerProps = InstanceType<typeof CodePreviewTrigger>["$props"]

export const CodePreviewThemeTrigger = parts.ThemeTrigger
export type CodePreviewThemeTriggerProps = InstanceType<typeof CodePreviewThemeTrigger>["$props"]

export const CodePreviewDirTrigger = parts.DirTrigger
export type CodePreviewDirTriggerProps = InstanceType<typeof CodePreviewDirTrigger>["$props"]

export const CodePreviewCopyTrigger = parts.CopyTrigger
export type CodePreviewCopyTriggerProps = InstanceType<typeof CodePreviewCopyTrigger>["$props"]

export const CodePreviewContext = parts.Context
export type CodePreviewContextProps = InstanceType<typeof CodePreviewContext>["$props"]

export const useCodePreview = parts.useMachine
export type UseCodePreviewProps = NonNullable<Parameters<typeof useCodePreview>[0]>
export type UseCodePreviewReturn = ReturnType<typeof useCodePreview>

export const useCodePreviewContext = parts.useContext
