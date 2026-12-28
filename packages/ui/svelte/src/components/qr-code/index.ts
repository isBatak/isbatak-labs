export {
  QrCodeRoot,
  QrCodeRootProvider,
  QrCodeFrame,
  QrCodePattern,
  QrCodeOverlay,
  QrCodeDownloadTrigger,
  QrCodeContext,
} from "./qr-code"

export type {
  QrCodeRootProps,
  QrCodeRootProviderProps,
  QrCodeFrameProps,
  QrCodePatternProps,
  QrCodeOverlayProps,
  QrCodeDownloadTriggerProps,
  QrCodeContextProps,
} from "./qr-code"

export { useQrCode, useQrCodeContext } from "./qr-code"
export type { UseQrCodeProps, UseQrCodeReturn } from "./qr-code"
export type {
  QrCodeGenerateOptions,
  QrCodeGenerateResult,
  ValueChangeDetails as QrCodeValueChangeDetails,
} from "@zag-js/qr-code"

export * as QrCode from "./namespace"
