<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"

  export type FileUploadTriggerProps = ComponentProps<typeof FileUpload.Trigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useFileUploadStyles } from "./file-upload-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FileUploadTriggerProps = $props()
  const styles = useFileUploadStyles()
</script>

<FileUpload.Trigger bind:ref {...props} data-slot="trigger" class={[!unstyled && styles().trigger, className]} />
