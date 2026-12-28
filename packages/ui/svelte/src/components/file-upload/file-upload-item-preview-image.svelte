<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"

  export type FileUploadItemPreviewImageProps = Omit<ComponentProps<typeof FileUpload.ItemPreviewImage>, "url"> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { untrack } from "svelte"
  import { useFileUploadStyles } from "./file-upload-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FileUploadItemPreviewImageProps = $props()
  const styles = useFileUploadStyles()
  const fileUpload = FileUpload.useContext()!
  const item = FileUpload.useItemContext()
  let url = $state("")

  $effect(() => {
    const { file } = item.current
    return untrack(() => fileUpload.api).createFileUrl(file, (next) => (url = next))
  })
</script>

{#if url}
  <FileUpload.ItemPreviewImage
    bind:ref
    {...props}
    {url}
    data-slot="itemPreviewImage"
    class={[!unstyled && styles().itemPreviewImage, className]}
  />
{/if}
