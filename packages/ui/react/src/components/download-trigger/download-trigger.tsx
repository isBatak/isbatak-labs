"use client"

import { ark, type HTMLArkProps } from "@isbatak/ark-kit/react/factory"
import { getWindow } from "@zag-js/dom-query"
import { downloadFile } from "@zag-js/utils/file"
import { styled } from "@isbatak/panda-ds/jsx"
import type { ComponentProps, MouseEvent, Ref } from "react"

type DownloadData = string | Blob | File

interface DownloadTriggerBaseProps extends HTMLArkProps<"button"> {
  /** The file's content, or a function that returns it on click. */
  data: DownloadData | (() => DownloadData | Promise<DownloadData>)
  /** The name to save the file under. */
  fileName: string
  /** The file's MIME type, such as `text/plain`. */
  mimeType: string
  ref?: Ref<HTMLButtonElement> | undefined
}

function DownloadTriggerBase({ data, fileName, mimeType, onClick, ...props }: DownloadTriggerBaseProps) {
  const download = async (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    const win = getWindow(event.currentTarget)
    const file = typeof data === "function" ? data() : data
    downloadFile({
      file: file instanceof Promise ? await file : file,
      name: fileName,
      type: mimeType,
      win,
    })
  }

  return <ark.button {...props} type="button" onClick={download} />
}

export const DownloadTrigger = styled(DownloadTriggerBase)
export type DownloadTriggerProps = ComponentProps<typeof DownloadTrigger>
