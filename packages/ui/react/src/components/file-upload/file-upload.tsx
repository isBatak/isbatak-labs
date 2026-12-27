"use client"

import { ark } from "@isbatak/ark-kit/react/factory"
import { createParts, definePrimitive, environment, field, locale } from "@isbatak/ark-kit/react"
import * as machine from "@zag-js/file-upload"
import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react"
import { createSlotRecipeContext } from "@isbatak/panda-ds/jsx"
import { fileUpload } from "@isbatak/panda-ds/recipes"

import { Icon } from "../icon/icon"

function connect<T extends PropTypes>(service: machine.Service, normalize: NormalizeProps<T>) {
  const api = machine.connect(service, normalize)
  return { ...api, getItemState: (props: machine.ItemProps) => ({ ...api.getItemState(props), file: props.file }) }
}

const FileUpload = createParts(
  definePrimitive({ anatomy: machine.anatomy, machine: machine.machine, props: machine.props, connect }),
  {
    root: "div",
    label: "label",
    dropzone: { tag: "div", props: ["disableClick"] },
    trigger: "button",
    clearTrigger: "button",
    itemGroup: { tag: "ul", props: ["type"], scope: true },
    item: { tag: "li", props: machine.itemProps, scope: true, from: "itemGroup" },
    itemPreview: { tag: "div", from: "item" },
    itemPreviewImage: { tag: "img", props: ["url"], from: "item" },
    itemName: { tag: "div", from: "item" },
    itemSizeText: { tag: "div", from: "item" },
    itemRemoveTrigger: { tag: "button", from: "item" },
    hiddenInput: "input",
  },
  [locale, environment, field({ ids: (ids) => ({ label: ids.label, hiddenInput: ids.control }) })],
)

interface ItemPreviewProps extends ComponentProps<typeof FileUpload.ItemPreview> {
  /** A pattern for the MIME type, such as `image/*`. Files of another type render nothing. */
  type?: string | undefined
}

function ItemPreview({ type = ".*", ...props }: ItemPreviewProps) {
  const { file } = FileUpload.useItemContext()
  return file.type.match(type) ? <FileUpload.ItemPreview {...props} /> : null
}

function ItemPreviewImage(props: Omit<ComponentProps<typeof FileUpload.ItemPreviewImage>, "url">) {
  const { file } = FileUpload.useItemContext()
  const { api } = FileUpload.useContext()!
  const createFileUrl = useRef(api.createFileUrl)
  createFileUrl.current = api.createFileUrl
  const [url, setUrl] = useState("")
  useEffect(() => createFileUrl.current(file, setUrl), [file])
  return url ? <FileUpload.ItemPreviewImage {...props} url={url} /> : null
}

function ItemName({ children, ...props }: ComponentProps<typeof FileUpload.ItemName>) {
  const { file } = FileUpload.useItemContext()
  return <FileUpload.ItemName {...props}>{children ?? file.name}</FileUpload.ItemName>
}

function ItemSizeText({ children, ...props }: ComponentProps<typeof FileUpload.ItemSizeText>) {
  const { file } = FileUpload.useItemContext()
  const { api } = FileUpload.useContext()!
  return <FileUpload.ItemSizeText {...props}>{children ?? api.getFileSize(file)}</FileUpload.ItemSizeText>
}

const { withProvider, withContext } = createSlotRecipeContext(fileUpload)

export const FileUploadRoot = withProvider(FileUpload.Root, "root")
export type FileUploadRootProps = ComponentProps<typeof FileUploadRoot>

export const FileUploadRootProvider = withProvider(FileUpload.RootProvider, "root")
export type FileUploadRootProviderProps = ComponentProps<typeof FileUploadRootProvider>

export const FileUploadLabel = withContext(FileUpload.Label, "label")
export type FileUploadLabelProps = ComponentProps<typeof FileUploadLabel>

export const FileUploadDropzone = withContext(FileUpload.Dropzone, "dropzone")
export type FileUploadDropzoneProps = ComponentProps<typeof FileUploadDropzone>

export const FileUploadDropzoneContent = withContext(ark.div, "dropzoneContent")
export type FileUploadDropzoneContentProps = ComponentProps<typeof FileUploadDropzoneContent>

export const FileUploadTrigger = withContext(FileUpload.Trigger, "trigger")
export type FileUploadTriggerProps = ComponentProps<typeof FileUploadTrigger>

export const FileUploadClearTrigger = withContext(FileUpload.ClearTrigger, "clearTrigger")
export type FileUploadClearTriggerProps = ComponentProps<typeof FileUploadClearTrigger>

export const FileUploadItemGroup = withContext(FileUpload.ItemGroup, "itemGroup")
export type FileUploadItemGroupProps = ComponentProps<typeof FileUploadItemGroup>

export const FileUploadItem = withContext(FileUpload.Item, "item")
export type FileUploadItemProps = ComponentProps<typeof FileUploadItem>

const StyledFileUploadItemPreview = withContext(ItemPreview, "itemPreview")
export type FileUploadItemPreviewProps = ComponentProps<typeof StyledFileUploadItemPreview>

export function FileUploadItemPreview({ children, ...props }: FileUploadItemPreviewProps) {
  return <StyledFileUploadItemPreview {...props}>{children ?? <Icon name="file" />}</StyledFileUploadItemPreview>
}

export const FileUploadItemPreviewImage = withContext(ItemPreviewImage, "itemPreviewImage")
export type FileUploadItemPreviewImageProps = ComponentProps<typeof FileUploadItemPreviewImage>

export const FileUploadItemContent = withContext(ark.div, "itemContent")
export type FileUploadItemContentProps = ComponentProps<typeof FileUploadItemContent>

export const FileUploadItemName = withContext(ItemName, "itemName")
export type FileUploadItemNameProps = ComponentProps<typeof FileUploadItemName>

export const FileUploadItemSizeText = withContext(ItemSizeText, "itemSizeText")
export type FileUploadItemSizeTextProps = ComponentProps<typeof FileUploadItemSizeText>

const StyledFileUploadItemDeleteTrigger = withContext(FileUpload.ItemRemoveTrigger, "itemDeleteTrigger")
export type FileUploadItemDeleteTriggerProps = ComponentProps<typeof StyledFileUploadItemDeleteTrigger>

export function FileUploadItemDeleteTrigger({ children, ...props }: FileUploadItemDeleteTriggerProps) {
  return (
    <StyledFileUploadItemDeleteTrigger aria-label="Remove file" {...props}>
      {children ?? <Icon name="close" />}
    </StyledFileUploadItemDeleteTrigger>
  )
}

const StyledFileUploadFileText = withContext(ark.span, "fileText")

export type FileUploadFileTextProps = ComponentProps<typeof StyledFileUploadFileText> & {
  /**
   * The text to show when no file is picked.
   * @default "Select file"
   */
  fallback?: ReactNode | undefined
}

export function FileUploadFileText({ fallback = "Select file", children, ...props }: FileUploadFileTextProps) {
  const fileUpload = FileUpload.useContext()!.api
  const files = fileUpload.acceptedFiles
  const text = files.length === 0 ? fallback : files.length === 1 ? files[0]?.name : `${files.length} files`
  return <StyledFileUploadFileText {...props}>{children ?? text}</StyledFileUploadFileText>
}

export type FileUploadItemsProps = Omit<FileUploadItemProps, "file"> & {
  /**
   * Show each file's size under its name.
   */
  showSize?: boolean | undefined
  /**
   * Show a button on each file that removes it.
   */
  clearable?: boolean | undefined
}

export function FileUploadItems({ showSize, clearable, ...props }: FileUploadItemsProps) {
  const fileUpload = FileUpload.useContext()!.api
  return fileUpload.acceptedFiles.map((file) => (
    <FileUploadItem key={file.name} file={file} {...props}>
      <FileUploadItemPreview />
      {showSize ? (
        <FileUploadItemContent>
          <FileUploadItemName />
          <FileUploadItemSizeText />
        </FileUploadItemContent>
      ) : (
        <FileUploadItemName flex="1" />
      )}
      {clearable && <FileUploadItemDeleteTrigger />}
    </FileUploadItem>
  ))
}

export type FileUploadListProps = FileUploadItemGroupProps & Pick<FileUploadItemsProps, "showSize" | "clearable">

export function FileUploadList({ showSize, clearable, ...props }: FileUploadListProps) {
  return (
    <FileUploadItemGroup {...props}>
      <FileUploadItems showSize={showSize} clearable={clearable} />
    </FileUploadItemGroup>
  )
}

export const FileUploadHiddenInput = FileUpload.HiddenInput
export type FileUploadHiddenInputProps = ComponentProps<typeof FileUploadHiddenInput>

export const FileUploadContext = FileUpload.Context
export type FileUploadContextProps = ComponentProps<typeof FileUploadContext>

export const useFileUpload = FileUpload.useMachine
export const useFileUploadContext = FileUpload.useContext
export type UseFileUploadProps = NonNullable<Parameters<typeof useFileUpload>[0]>
export type UseFileUploadReturn = ReturnType<typeof useFileUpload>
