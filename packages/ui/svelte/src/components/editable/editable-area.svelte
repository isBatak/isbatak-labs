<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Editable } from "./editable-parts.svelte"

  export type EditableAreaProps = ComponentProps<typeof Editable.Area> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useEditableStyles } from "./editable-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: EditableAreaProps = $props()
  const styles = useEditableStyles()
</script>

<Editable.Area bind:ref {...props} data-slot="area" class={[!unstyled && styles().area, className]} />
