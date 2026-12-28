<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Editable } from "./editable-parts.svelte"

  export type EditableControlProps = ComponentProps<typeof Editable.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useEditableStyles } from "./editable-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: EditableControlProps = $props()
  const styles = useEditableStyles()
</script>

<Editable.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
