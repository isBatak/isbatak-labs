import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { ark } from "@isbatak/ark-kit/solid"
import { createParts, definePrimitive, environment, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/splitter"
import type { ComponentProps } from "@solidjs/web"
import { omit } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { splitter } from "@isbatak/panda-ds/recipes"

const primitive = definePrimitive({
  ...machine,
  connect: <T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) => {
    const api = machine.connect(service, normalize)
    return { ...api, getResizeTriggerIndicatorProps: api.getResizeTriggerIndicator }
  },
})

const Splitter = createParts(
  primitive,
  {
    root: "div",
    panel: "div",
    resizeTrigger: { tag: "button", scope: true },
    resizeTriggerIndicator: { tag: "div", from: "resizeTrigger" },
  },
  [locale, environment],
)

const { withProvider, withContext } = createSlotRecipeContext(splitter)

export const SplitterRoot = withProvider(Splitter.Root, "root")
export type SplitterRootProps = ComponentProps<typeof SplitterRoot>

export const SplitterRootProvider = withProvider(Splitter.RootProvider, "root")
export type SplitterRootProviderProps = ComponentProps<typeof SplitterRootProvider>

export const SplitterPanel = withContext(Splitter.Panel, "panel")
export type SplitterPanelProps = ComponentProps<typeof SplitterPanel>

export const SplitterResizeTriggerSeparator = withContext(ark.div, "resizeTriggerSeparator")
export type SplitterResizeTriggerSeparatorProps = ComponentProps<typeof SplitterResizeTriggerSeparator>

export const SplitterResizeTriggerIndicator = withContext(Splitter.ResizeTriggerIndicator, "resizeTriggerIndicator")
export type SplitterResizeTriggerIndicatorProps = ComponentProps<typeof SplitterResizeTriggerIndicator>

const StyledSplitterResizeTrigger = withContext(Splitter.ResizeTrigger, "resizeTrigger")
export type SplitterResizeTriggerProps = ComponentProps<typeof StyledSplitterResizeTrigger>

export function SplitterResizeTrigger(props: SplitterResizeTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledSplitterResizeTrigger aria-label="Resize" {...rest}>
      {props.children ?? (
        <>
          <SplitterResizeTriggerSeparator />
          <SplitterResizeTriggerIndicator />
        </>
      )}
    </StyledSplitterResizeTrigger>
  )
}

export const SplitterContext = Splitter.Context
export type SplitterContextProps = ComponentProps<typeof Splitter.Context>

export const useSplitter = Splitter.useMachine
export const useSplitterContext = Splitter.useContext
export type UseSplitterProps = NonNullable<Parameters<typeof useSplitter>[0]>
export type UseSplitterReturn = ReturnType<typeof useSplitter>
