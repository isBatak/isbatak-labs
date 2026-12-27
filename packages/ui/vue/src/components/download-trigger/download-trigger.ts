import { ark, type HTMLArkProps, type PartComponent, type PolymorphicSlots } from "@isbatak/ark-kit/vue"
import { styled } from "@isbatak/vue-ui/jsx"
import { getWindow } from "@zag-js/dom-query"
import { downloadFile } from "@zag-js/utils/file"
import { type Component, defineComponent, h, mergeProps } from "vue"
import type { ComponentProps } from "vue-component-type-helpers"

type DownloadData = string | Blob | File

interface DownloadTriggerBaseProps extends HTMLArkProps<"button"> {
  /** The file's content, or a function that returns it on click. */
  data: DownloadData | (() => DownloadData | Promise<DownloadData>)
  /** The name to save the file under. */
  fileName: string
  /** The file's MIME type, such as `text/plain`. */
  mimeType: string
}

const DownloadTriggerBase = defineComponent({
  name: "DownloadTrigger",
  inheritAttrs: false,
  props: ["data", "fileName", "mimeType"],
  setup(props, { attrs, slots }) {
    const download = async (event: MouseEvent) => {
      if (event.defaultPrevented) return
      const win = getWindow(event.currentTarget as HTMLElement)
      const { data, fileName, mimeType } = props as DownloadTriggerBaseProps
      const file = await (typeof data === "function" ? data() : data)
      downloadFile({ file, name: fileName, type: mimeType, win })
    }
    return () => h(ark.button as Component, mergeProps({ type: "button" }, attrs, { onClick: download }), slots)
  },
}) as unknown as PartComponent<DownloadTriggerBaseProps, PolymorphicSlots>

export const DownloadTrigger = styled(DownloadTriggerBase)
export type DownloadTriggerProps = ComponentProps<typeof DownloadTrigger>
