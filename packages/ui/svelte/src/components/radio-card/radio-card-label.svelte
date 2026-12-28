<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "../radio-group/radio-group-parts.svelte"

  export type RadioCardLabelProps = ComponentProps<typeof RadioGroup.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useRadioCardStyles } from "./radio-card-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RadioCardLabelProps = $props()
  const styles = useRadioCardStyles()
</script>

<RadioGroup.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
