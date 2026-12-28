<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"

  export type FileUploadLabelProps = ComponentProps<typeof FileUpload.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useFileUploadStyles } from "./file-upload-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FileUploadLabelProps = $props()
  const styles = useFileUploadStyles()
</script>

<FileUpload.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
