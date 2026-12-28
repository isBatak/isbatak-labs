<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"

  export type FileUploadItemGroupProps = ComponentProps<typeof FileUpload.ItemGroup> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useFileUploadStyles } from "./file-upload-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FileUploadItemGroupProps = $props()
  const styles = useFileUploadStyles()
</script>

<FileUpload.ItemGroup bind:ref {...props} data-slot="itemGroup" class={[!unstyled && styles().itemGroup, className]} />
