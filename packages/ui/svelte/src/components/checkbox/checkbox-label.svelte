<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Checkbox } from "./checkbox-parts"

  export type CheckboxLabelProps = ComponentProps<typeof Checkbox.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCheckboxStyles } from "./checkbox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CheckboxLabelProps = $props()
  const styles = useCheckboxStyles()
</script>

<Checkbox.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
