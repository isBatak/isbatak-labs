export {
  SignaturePadRoot,
  SignaturePadRootProvider,
  SignaturePadLabel,
  SignaturePadControl,
  SignaturePadSegment,
  SignaturePadGuide,
  SignaturePadClearTrigger,
  SignaturePadHiddenInput,
  SignaturePadContext,
} from "./signature-pad"

export type {
  SignaturePadRootProps,
  SignaturePadRootProviderProps,
  SignaturePadLabelProps,
  SignaturePadControlProps,
  SignaturePadSegmentProps,
  SignaturePadGuideProps,
  SignaturePadClearTriggerProps,
  SignaturePadHiddenInputProps,
  SignaturePadContextProps,
} from "./signature-pad"

export { useSignaturePad, useSignaturePadContext } from "./signature-pad"
export type { UseSignaturePadProps, UseSignaturePadReturn } from "./signature-pad"
export type {
  DrawDetails as SignaturePadDrawDetails,
  DrawEndDetails as SignaturePadDrawEndDetails,
  DrawingOptions as SignaturePadDrawingOptions,
} from "@zag-js/signature-pad"

export * as SignaturePad from "./namespace"
