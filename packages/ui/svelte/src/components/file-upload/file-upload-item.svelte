<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"

  export type FileUploadItemProps = ComponentProps<typeof FileUpload.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useFileUploadStyles } from "./file-upload-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FileUploadItemProps = $props()
  const styles = useFileUploadStyles()
</script>

<FileUpload.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
