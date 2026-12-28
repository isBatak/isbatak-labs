<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Editable } from "./editable-parts.svelte"

  export type EditableCancelTriggerProps = ComponentProps<typeof Editable.CancelTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useEditableStyles } from "./editable-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: EditableCancelTriggerProps = $props()
  const styles = useEditableStyles()
</script>

<Editable.CancelTrigger
  bind:ref
  {...props}
  data-slot="cancelTrigger"
  class={[!unstyled && styles().cancelTrigger, className]}
/>
