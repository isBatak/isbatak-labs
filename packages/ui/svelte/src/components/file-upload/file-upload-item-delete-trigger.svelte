<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"

  export type FileUploadItemDeleteTriggerProps = ComponentProps<typeof FileUpload.ItemRemoveTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { useFileUploadStyles } from "./file-upload-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    ...props
  }: FileUploadItemDeleteTriggerProps = $props()
  const styles = useFileUploadStyles()
</script>

<FileUpload.ItemRemoveTrigger
  bind:ref
  aria-label="Remove file"
  {...props}
  data-slot="itemDeleteTrigger"
  class={[!unstyled && styles().itemDeleteTrigger, className]}
>
  {#if children}{@render children()}{:else}<Icon name="close" />{/if}
</FileUpload.ItemRemoveTrigger>
