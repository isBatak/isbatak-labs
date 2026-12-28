<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Editable } from "./editable-parts.svelte"

  export type EditableSubmitTriggerProps = ComponentProps<typeof Editable.SubmitTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useEditableStyles } from "./editable-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: EditableSubmitTriggerProps = $props()
  const styles = useEditableStyles()
</script>

<Editable.SubmitTrigger
  bind:ref
  {...props}
  data-slot="submitTrigger"
  class={[!unstyled && styles().submitTrigger, className]}
/>
