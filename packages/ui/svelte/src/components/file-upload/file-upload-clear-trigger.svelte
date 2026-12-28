<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"

  export type FileUploadClearTriggerProps = ComponentProps<typeof FileUpload.ClearTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useFileUploadStyles } from "./file-upload-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FileUploadClearTriggerProps = $props()
  const styles = useFileUploadStyles()
</script>

<FileUpload.ClearTrigger
  bind:ref
  {...props}
  data-slot="clearTrigger"
  class={[!unstyled && styles().clearTrigger, className]}
/>
