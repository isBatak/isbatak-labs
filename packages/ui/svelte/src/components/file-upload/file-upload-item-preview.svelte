<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { FileUpload } from "./file-upload-parts"

  export type FileUploadItemPreviewProps = ComponentProps<typeof FileUpload.ItemPreview> & {
    /** A pattern for the MIME type, such as `image/*`. Files of another type render nothing. */
    type?: string | undefined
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
    type = ".*",
    children,
    ...props
  }: FileUploadItemPreviewProps = $props()
  const item = FileUpload.useItemContext()
  const styles = useFileUploadStyles()
</script>

{#if item.current.file.type.match(type)}
  <FileUpload.ItemPreview
    bind:ref
    {...props}
    data-slot="itemPreview"
    class={[!unstyled && styles().itemPreview, className]}
  >
    {#if children}{@render children()}{:else}<Icon name="file" />{/if}
  </FileUpload.ItemPreview>
{/if}
