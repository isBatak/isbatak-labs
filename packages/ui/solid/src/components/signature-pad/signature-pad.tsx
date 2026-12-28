import { createParts, environment, field, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/signature-pad"
import type { ComponentProps } from "@solidjs/web"
import { omit, Show, For } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { signaturePad } from "@isbatak/panda-ds/recipes"
import { Icon } from "../icon/icon"

const SignaturePad = createParts(
  machine,
  {
    root: "div",
    label: "label",
    control: "div",
    segment: {
      tag: "svg",
      children: (api) => (
        <>
          <title>Signature</title>
          <For each={api().paths}>{(path) => <path {...api().getSegmentPathProps({ path })} />}</For>
          <Show when={api().currentPath}>{(path) => <path {...api().getSegmentPathProps({ path: path() })} />}</Show>
        </>
      ),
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

export function SignaturePadClearTrigger(props: SignaturePadClearTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledSignaturePadClearTrigger {...rest}>{props.children ?? <Icon name="undo" />}</StyledSignaturePadClearTrigger>
  )
}

export const SignaturePadHiddenInput = SignaturePad.HiddenInput
export type SignaturePadHiddenInputProps = ComponentProps<typeof SignaturePadHiddenInput>

export const SignaturePadContext = SignaturePad.Context
export type SignaturePadContextProps = ComponentProps<typeof SignaturePad.Context>

export const useSignaturePad = SignaturePad.useMachine
export const useSignaturePadContext = SignaturePad.useContext
export type UseSignaturePadProps = NonNullable<Parameters<typeof useSignaturePad>[0]>
export type UseSignaturePadReturn = ReturnType<typeof useSignaturePad>
