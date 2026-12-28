<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "./radio-group-parts.svelte"

  export type RadioGroupLabelProps = ComponentProps<typeof RadioGroup.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useRadioGroupStyles } from "./radio-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RadioGroupLabelProps = $props()
  const styles = useRadioGroupStyles()
</script>

<RadioGroup.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
