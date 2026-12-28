<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Editable } from "./editable-parts.svelte"

  export type EditableLabelProps = ComponentProps<typeof Editable.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useEditableStyles } from "./editable-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: EditableLabelProps = $props()
  const styles = useEditableStyles()
</script>

<Editable.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
