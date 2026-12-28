import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/qr-code"

export const QrCode = createParts(
  machine,
  {
    root: "div",
    frame: "svg",
    pattern: "path",
    overlay: "div",
    downloadTrigger: { tag: "button", props: ["fileName", "mimeType", "quality"] },
  },
  [locale, environment],
)
