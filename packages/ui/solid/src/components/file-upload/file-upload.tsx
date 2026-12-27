import type { NormalizeProps, PropTypes } from "@zag-js/types"
import { ark } from "@isbatak/ark-kit/solid"
import { createParts, definePrimitive, environment, field, locale } from "@isbatak/ark-kit/solid"
import * as machine from "@zag-js/file-upload"
import type { ComponentProps, JSX } from "@solidjs/web"
import { For, omit, Show, createEffect, createMemo, createSignal, untrack } from "solid-js"
import { createSlotRecipeContext } from "@isbatak/solid-ui/jsx"
import { fileUpload } from "@isbatak/panda-ds/recipes"

import { Icon } from "../icon"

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

function ItemPreview(props: ItemPreviewProps) {
  const item = FileUpload.useItemContext()
  const rest = omit(props, "type")
  return (
    <Show when={item().file.type.match(props.type ?? ".*")}>
      <FileUpload.ItemPreview {...rest} />
    </Show>
  )
}

function ItemPreviewImage(props: Omit<ComponentProps<typeof FileUpload.ItemPreviewImage>, "url">) {
  const item = FileUpload.useItemContext()
  const { api } = FileUpload.useContext()!
  const file = createMemo(() => item().file)
  const [url, setUrl] = createSignal("")
  createEffect(file, (file) => untrack(api).createFileUrl(file, setUrl))
  return <Show when={url()}>{(url) => <FileUpload.ItemPreviewImage {...props} url={url()} />}</Show>
}

function ItemName(props: ComponentProps<typeof FileUpload.ItemName>) {
  const item = FileUpload.useItemContext()
  return <FileUpload.ItemName {...props}>{props.children ?? item().file.name}</FileUpload.ItemName>
}

function ItemSizeText(props: ComponentProps<typeof FileUpload.ItemSizeText>) {
  const item = FileUpload.useItemContext()
  const { api } = FileUpload.useContext()!
  return (
    <FileUpload.ItemSizeText {...props}>{props.children ?? api().getFileSize(item().file)}</FileUpload.ItemSizeText>
  )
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

export const FileUploadItemPreviewImage = withContext(ItemPreviewImage, "itemPreviewImage")
export type FileUploadItemPreviewImageProps = ComponentProps<typeof FileUploadItemPreviewImage>

export const FileUploadItemContent = withContext(ark.div, "itemContent")
export type FileUploadItemContentProps = ComponentProps<typeof FileUploadItemContent>

export const FileUploadItemName = withContext(ItemName, "itemName")
export type FileUploadItemNameProps = ComponentProps<typeof FileUploadItemName>

export const FileUploadItemSizeText = withContext(ItemSizeText, "itemSizeText")
export type FileUploadItemSizeTextProps = ComponentProps<typeof FileUploadItemSizeText>

const StyledFileUploadItemPreview = withContext(ItemPreview, "itemPreview")
export type FileUploadItemPreviewProps = ComponentProps<typeof StyledFileUploadItemPreview>

export function FileUploadItemPreview(props: FileUploadItemPreviewProps) {
  const rest = omit(props, "children")
  return <StyledFileUploadItemPreview {...rest}>{props.children ?? <Icon name="file" />}</StyledFileUploadItemPreview>
}

const StyledFileUploadItemDeleteTrigger = withContext(FileUpload.ItemRemoveTrigger, "itemDeleteTrigger")
export type FileUploadItemDeleteTriggerProps = ComponentProps<typeof StyledFileUploadItemDeleteTrigger>

export function FileUploadItemDeleteTrigger(props: FileUploadItemDeleteTriggerProps) {
  const rest = omit(props, "children")
  return (
    <StyledFileUploadItemDeleteTrigger aria-label="Remove file" {...rest}>
      {props.children ?? <Icon name="close" />}
    </StyledFileUploadItemDeleteTrigger>
  )
}

const StyledFileUploadFileText = withContext(ark.span, "fileText")

export type FileUploadFileTextProps = ComponentProps<typeof StyledFileUploadFileText> & {
  fallback?: JSX.Element | undefined
}

export function FileUploadFileText(props: FileUploadFileTextProps) {
  const rest = omit(props, "fallback", "children")
  const { api: fileUpload } = useFileUploadContext()!
  const text = () => {
    const files = fileUpload().acceptedFiles
    if (files.length === 0) return props.fallback ?? "Select file"
    return files.length === 1 ? files[0]?.name : `${files.length} files`
  }
  return <StyledFileUploadFileText {...rest}>{props.children ?? text()}</StyledFileUploadFileText>
}

export type FileUploadItemsProps = Omit<FileUploadItemProps, "file"> & {
  showSize?: boolean | undefined
  clearable?: boolean | undefined
}

export function FileUploadItems(props: FileUploadItemsProps) {
  const rest = omit(props, "showSize", "clearable")
  const { api: fileUpload } = useFileUploadContext()!
  return (
    <For each={fileUpload().acceptedFiles}>
      {(file) => (
        <FileUploadItem file={file} {...rest}>
          <FileUploadItemPreview />
          <Show when={props.showSize} fallback={<FileUploadItemName flex="1" />}>
            <FileUploadItemContent>
              <FileUploadItemName />
              <FileUploadItemSizeText />
            </FileUploadItemContent>
          </Show>
          <Show when={props.clearable}>
            <FileUploadItemDeleteTrigger />
          </Show>
        </FileUploadItem>
      )}
    </For>
  )
}

export type FileUploadListProps = FileUploadItemGroupProps & Pick<FileUploadItemsProps, "showSize" | "clearable">

export function FileUploadList(props: FileUploadListProps) {
  const rest = omit(props, "showSize", "clearable")
  return (
    <FileUploadItemGroup {...rest}>
      <FileUploadItems showSize={props.showSize} clearable={props.clearable} />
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
