<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"

  type DownloadData = string | Blob | File

  export type DownloadTriggerProps = HTMLArkProps<"button"> & {
    /** The file's content, or a function that returns it on click. */
    data: DownloadData | (() => DownloadData | Promise<DownloadData>)
    /** The name to save the file under. */
    fileName: string
    /** The file's MIME type, such as `text/plain`. */
    mimeType: string
  }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { getWindow } from "@zag-js/dom-query"
  import { downloadFile } from "@zag-js/utils/file"

  let {
    ref = $bindable(null),
    data,
    fileName,
    mimeType,
    onclick,
    ...props
  }: DownloadTriggerProps = $props()

  const download = async (event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) => {
    onclick?.(event)
    if (event.defaultPrevented) return
    const win = getWindow(event.currentTarget)
    const file = await (typeof data === "function" ? data() : data)
    downloadFile({ file, name: fileName, type: mimeType, win })
  }
</script>

<Ark as="button" type="button" bind:ref {...props} onclick={download} />
