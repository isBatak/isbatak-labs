import type { ComponentProps } from "svelte"
import { ImageCropper } from "./image-cropper-parts"

export { default as ImageCropperRoot, type ImageCropperRootProps } from "./image-cropper-root.svelte"
export {
  default as ImageCropperRootProvider,
  type ImageCropperRootProviderProps,
} from "./image-cropper-root-provider.svelte"
export { default as ImageCropperViewport, type ImageCropperViewportProps } from "./image-cropper-viewport.svelte"
export { default as ImageCropperImage, type ImageCropperImageProps } from "./image-cropper-image.svelte"
export { default as ImageCropperSelection, type ImageCropperSelectionProps } from "./image-cropper-selection.svelte"
export { default as ImageCropperHandle, type ImageCropperHandleProps } from "./image-cropper-handle.svelte"
export { default as ImageCropperGrid, type ImageCropperGridProps } from "./image-cropper-grid.svelte"

export const ImageCropperContext = ImageCropper.Context
export type ImageCropperContextProps = ComponentProps<typeof ImageCropper.Context>

export const useImageCropper = ImageCropper.useMachine
export const useImageCropperContext = ImageCropper.useContext
export type UseImageCropperProps = Exclude<Parameters<typeof useImageCropper>[0], () => unknown>
export type UseImageCropperReturn = ReturnType<typeof useImageCropper>
