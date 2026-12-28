<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Editable } from "./editable-parts.svelte"

  export type EditablePreviewProps = ComponentProps<typeof Editable.Preview> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useEditableStyles } from "./editable-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: EditablePreviewProps = $props()
  const styles = useEditableStyles()
  const editable = Editable.useContext()!
</script>

<Editable.Preview bind:ref {...props} data-slot="preview" class={[!unstyled && styles().preview, className]}>
  {#if children}{@render children()}{:else}{editable.api.previewText}{/if}
</Editable.Preview>
