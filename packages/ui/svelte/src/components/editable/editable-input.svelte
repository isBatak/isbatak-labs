<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Editable } from "./editable-parts.svelte"

  export type EditableInputProps = ComponentProps<typeof Editable.Input> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useEditableStyles } from "./editable-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: EditableInputProps = $props()
  const styles = useEditableStyles()
</script>

<Editable.Input bind:ref {...props} data-slot="input" class={[!unstyled && styles().input, className]} />
