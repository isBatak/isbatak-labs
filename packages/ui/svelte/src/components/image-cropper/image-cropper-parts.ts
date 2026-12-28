import { createParts, environment, locale } from "@isbatak/ark-kit/svelte"
import * as machine from "@zag-js/image-cropper"

export const ImageCropper = createParts(
  machine,
  {
    root: "div",
    viewport: "div",
    image: "img",
    selection: "div",
    handle: { tag: "div", props: ["placement"] },
    grid: { tag: "div", props: ["axis"] },
  },
  [locale, environment],
)
