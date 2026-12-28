import type { ComponentProps } from "svelte"
import { FileUpload } from "./file-upload-parts"

export const FileUploadHiddenInput = FileUpload.HiddenInput
export type FileUploadHiddenInputProps = ComponentProps<typeof FileUpload.HiddenInput>

export const FileUploadContext = FileUpload.Context
export type FileUploadContextProps = ComponentProps<typeof FileUpload.Context>

export const useFileUpload = FileUpload.useMachine
export const useFileUploadContext = FileUpload.useContext
export type UseFileUploadProps = Exclude<Parameters<typeof useFileUpload>[0], () => unknown>
export type UseFileUploadReturn = ReturnType<typeof useFileUpload>
