<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"

  export type FileUploadItemSizeTextProps = ComponentProps<typeof FileUpload.ItemSizeText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useFileUploadStyles } from "./file-upload-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: FileUploadItemSizeTextProps = $props()
  const styles = useFileUploadStyles()
  const fileUpload = FileUpload.useContext()!
  const item = FileUpload.useItemContext()
</script>

<FileUpload.ItemSizeText
  bind:ref
  {...props}
  data-slot="itemSizeText"
  class={[!unstyled && styles().itemSizeText, className]}
>
  {#if children}{@render children()}{:else}{fileUpload.api.getFileSize(item.current.file)}{/if}
</FileUpload.ItemSizeText>
