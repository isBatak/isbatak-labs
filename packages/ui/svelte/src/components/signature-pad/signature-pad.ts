import type { ComponentProps } from "svelte"
import { SignaturePad } from "./signature-pad-parts"

export { default as SignaturePadRoot, type SignaturePadRootProps } from "./signature-pad-root.svelte"
export {
  default as SignaturePadRootProvider,
  type SignaturePadRootProviderProps,
} from "./signature-pad-root-provider.svelte"
export { default as SignaturePadLabel, type SignaturePadLabelProps } from "./signature-pad-label.svelte"
export { default as SignaturePadControl, type SignaturePadControlProps } from "./signature-pad-control.svelte"
export { default as SignaturePadSegment, type SignaturePadSegmentProps } from "./signature-pad-segment.svelte"
export { default as SignaturePadGuide, type SignaturePadGuideProps } from "./signature-pad-guide.svelte"
export {
  default as SignaturePadClearTrigger,
  type SignaturePadClearTriggerProps,
} from "./signature-pad-clear-trigger.svelte"

export const SignaturePadHiddenInput = SignaturePad.HiddenInput
export type SignaturePadHiddenInputProps = ComponentProps<typeof SignaturePad.HiddenInput>

export const SignaturePadContext = SignaturePad.Context
export type SignaturePadContextProps = ComponentProps<typeof SignaturePad.Context>

export const useSignaturePad = SignaturePad.useMachine
export const useSignaturePadContext = SignaturePad.useContext
export type UseSignaturePadProps = Exclude<Parameters<typeof useSignaturePad>[0], () => unknown>
export type UseSignaturePadReturn = ReturnType<typeof useSignaturePad>
