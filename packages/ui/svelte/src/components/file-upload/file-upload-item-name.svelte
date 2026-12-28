<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"

  export type FileUploadItemNameProps = ComponentProps<typeof FileUpload.ItemName> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useFileUploadStyles } from "./file-upload-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: FileUploadItemNameProps = $props()
  const styles = useFileUploadStyles()
  const item = FileUpload.useItemContext()
</script>

<FileUpload.ItemName bind:ref {...props} data-slot="itemName" class={[!unstyled && styles().itemName, className]}>
  {#if children}{@render children()}{:else}{item.current.file.name}{/if}
</FileUpload.ItemName>
