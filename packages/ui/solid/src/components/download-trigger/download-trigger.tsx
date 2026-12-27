import { ark, type HTMLArkProps } from "@isbatak/ark-kit/solid"
import { styled } from "@isbatak/solid-ui/jsx"
import { getWindow } from "@zag-js/dom-query"
import { mergeProps } from "@zag-js/solid"
import { downloadFile } from "@zag-js/utils/file"
import type { ComponentProps } from "@solidjs/web"
import { omit } from "solid-js"

type DownloadData = string | Blob | File

interface DownloadTriggerBaseProps extends HTMLArkProps<"button"> {
  /** The file's content, or a function that returns it on click. */
  data: DownloadData | (() => DownloadData | Promise<DownloadData>)
  /** The name to save the file under. */
  fileName: string
  /** The file's MIME type, such as `text/plain`. */
  mimeType: string
}

function DownloadTriggerBase(props: DownloadTriggerBaseProps) {
  const rest = omit(props, "data", "fileName", "mimeType")
  const download = async (event: MouseEvent & { currentTarget: HTMLButtonElement }) => {
    if (event.defaultPrevented) return
    const win = getWindow(event.currentTarget)
    const { data, fileName, mimeType } = props
    const file = typeof data === "function" ? data() : data
    downloadFile({ file: file instanceof Promise ? await file : file, name: fileName, type: mimeType, win })
  }
  return <ark.button {...mergeProps(rest, { type: "button", onClick: download })} />
}

export const DownloadTrigger = styled(DownloadTriggerBase)
export type DownloadTriggerProps = ComponentProps<typeof DownloadTrigger>
