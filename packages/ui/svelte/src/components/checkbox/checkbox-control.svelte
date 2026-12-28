<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Checkbox } from "./checkbox-parts"

  export type CheckboxControlProps = ComponentProps<typeof Checkbox.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import CheckboxIndicator from "./checkbox-indicator.svelte"
  import { useCheckboxStyles } from "./checkbox-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: CheckboxControlProps = $props()
  const styles = useCheckboxStyles()
</script>

<Checkbox.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]}>
  {#if children}{@render children()}{:else}<CheckboxIndicator />{/if}
</Checkbox.Control>
