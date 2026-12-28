<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Checkbox } from "../checkbox/checkbox-parts"

  export type CheckboxCardLabelProps = ComponentProps<typeof Checkbox.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCheckboxCardStyles } from "./checkbox-card-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CheckboxCardLabelProps = $props()
  const styles = useCheckboxCardStyles()
</script>

<Checkbox.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
