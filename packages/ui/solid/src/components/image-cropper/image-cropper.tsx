import { createParts, environment, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/image-cropper"
import type { ComponentProps } from "@solidjs/web"
import { omit, Show, children } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { imageCropper } from "@isbatak/panda-ds/recipes"

const ImageCropper = createParts(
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

const { withProvider, withContext } = createSlotRecipeContext(imageCropper)

export const ImageCropperRoot = withProvider(ImageCropper.Root, "root", {
  forwardProps: ["aspectRatio", "zoom", "minWidth", "minHeight", "maxWidth", "maxHeight"],
})
export type ImageCropperRootProps = ComponentProps<typeof ImageCropperRoot>

export const ImageCropperRootProvider = withProvider(ImageCropper.RootProvider, "root")
export type ImageCropperRootProviderProps = ComponentProps<typeof ImageCropperRootProvider>

export const ImageCropperViewport = withContext(ImageCropper.Viewport, "viewport")
export type ImageCropperViewportProps = ComponentProps<typeof ImageCropperViewport>

export const ImageCropperImage = withContext(ImageCropper.Image, "image")
export type ImageCropperImageProps = ComponentProps<typeof ImageCropperImage>

const StyledImageCropperHandle = withContext(ImageCropper.Handle, "handle")
export type ImageCropperHandleProps = ComponentProps<typeof StyledImageCropperHandle>

export function ImageCropperHandle(props: ImageCropperHandleProps) {
  const rest = omit(props, "children")
  return <StyledImageCropperHandle {...rest}>{props.children ?? <div />}</StyledImageCropperHandle>
}

export const ImageCropperGrid = withContext(ImageCropper.Grid, "grid")
export type ImageCropperGridProps = ComponentProps<typeof ImageCropperGrid>

const StyledImageCropperSelection = withContext(ImageCropper.Selection, "selection")
export type ImageCropperSelectionProps = ComponentProps<typeof StyledImageCropperSelection>

export function ImageCropperSelection(props: ImageCropperSelectionProps) {
  const rest = omit(props, "children")
  const content = children(() => props.children)
  return (
    <StyledImageCropperSelection {...rest}>
      <Show
        when={content()}
        fallback={
          <>
            <ImageCropperHandle placement="nw" />
            <ImageCropperHandle placement="n" />
            <ImageCropperHandle placement="ne" />
            <ImageCropperHandle placement="e" />
            <ImageCropperHandle placement="se" />
            <ImageCropperHandle placement="s" />
            <ImageCropperHandle placement="sw" />
            <ImageCropperHandle placement="w" />
            <ImageCropperGrid axis="horizontal" />
            <ImageCropperGrid axis="vertical" />
          </>
        }
      >
        {content()}
      </Show>
    </StyledImageCropperSelection>
  )
}

export const ImageCropperContext = ImageCropper.Context
export type ImageCropperContextProps = ComponentProps<typeof ImageCropper.Context>

export const useImageCropper = ImageCropper.useMachine
export const useImageCropperContext = ImageCropper.useContext
export type UseImageCropperProps = NonNullable<Parameters<typeof useImageCropper>[0]>
export type UseImageCropperReturn = ReturnType<typeof useImageCropper>
