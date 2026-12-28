<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Editable } from "./editable-parts.svelte"

  export type EditableEditTriggerProps = ComponentProps<typeof Editable.EditTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useEditableStyles } from "./editable-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: EditableEditTriggerProps = $props()
  const styles = useEditableStyles()
</script>

<Editable.EditTrigger
  bind:ref
  {...props}
  data-slot="editTrigger"
  class={[!unstyled && styles().editTrigger, className]}
/>
