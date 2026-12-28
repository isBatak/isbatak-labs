<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Fieldset } from "./fieldset-parts"

  export type FieldsetLegendProps = ComponentProps<typeof Fieldset.Legend> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useFieldsetStyles } from "./fieldset-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FieldsetLegendProps = $props()
  const styles = useFieldsetStyles()
</script>

<Fieldset.Legend bind:ref {...props} data-slot="legend" class={[!unstyled && styles().legend, className]} />
