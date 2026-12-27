import { createParts, environment, field, locale } from "@isbatak/ark-kit/vue"
import * as machine from "@zag-js/signature-pad"
import { defineComponent, h, type Component } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"
import { createSlotRecipeContext } from "@isbatak/vue-ui/jsx"
import { signaturePad } from "@isbatak/panda-ds/recipes"
import { Icon } from "../icon"

const SignaturePad = createParts(
  machine,
  {
    root: { tag: "div", model: "paths" },
    label: "label",
    control: "div",
    segment: {
      tag: "svg",
      children: (api) => [
        h("title", "Signature"),
        ...api.paths.map((path) => h("path", api.getSegmentPathProps({ path }))),
        api.currentPath && h("path", api.getSegmentPathProps({ path: api.currentPath })),
      ],
    },
    guide: "div",
    clearTrigger: "button",
    hiddenInput: { tag: "input", props: ["value"] },
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) })],
)

const { withProvider, withContext } = createSlotRecipeContext(signaturePad)

export const SignaturePadRoot = withProvider(SignaturePad.Root, "root")
export type SignaturePadRootProps = ComponentProps<typeof SignaturePadRoot>

export const SignaturePadRootProvider = withProvider(SignaturePad.RootProvider, "root")
export type SignaturePadRootProviderProps = ComponentProps<typeof SignaturePadRootProvider>

export const SignaturePadLabel = withContext(SignaturePad.Label, "label")
export type SignaturePadLabelProps = ComponentProps<typeof SignaturePadLabel>

export const SignaturePadControl = withContext(SignaturePad.Control, "control")
export type SignaturePadControlProps = ComponentProps<typeof SignaturePadControl>

export const SignaturePadSegment = withContext(SignaturePad.Segment, "segment")
export type SignaturePadSegmentProps = ComponentProps<typeof SignaturePadSegment>

export const SignaturePadGuide = withContext(SignaturePad.Guide, "guide")
export type SignaturePadGuideProps = ComponentProps<typeof SignaturePadGuide>

const StyledSignaturePadClearTrigger = withContext(SignaturePad.ClearTrigger, "clearTrigger")
export type SignaturePadClearTriggerProps = ComponentProps<typeof StyledSignaturePadClearTrigger>

export const SignaturePadClearTrigger = defineComponent({
  name: "SignaturePadClearTrigger",
  inheritAttrs: false,
  setup(_, { attrs, slots }) {
    return () =>
      h(StyledSignaturePadClearTrigger as Component, attrs, slots.default ?? (() => h(Icon, { name: "undo" })))
  },
}) as unknown as typeof StyledSignaturePadClearTrigger

export const SignaturePadHiddenInput = SignaturePad.HiddenInput
export type SignaturePadHiddenInputProps = ComponentProps<typeof SignaturePadHiddenInput>

export const SignaturePadContext = SignaturePad.Context
export type SignaturePadContextProps = ComponentProps<typeof SignaturePadContext>

export const useSignaturePad = SignaturePad.useMachine
export const useSignaturePadContext = SignaturePad.useContext
export type UseSignaturePadProps = NonNullable<Parameters<typeof useSignaturePad>[0]>
export type UseSignaturePadReturn = ReturnType<typeof useSignaturePad>
