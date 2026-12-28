<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectLabelProps = ComponentProps<typeof Select.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSelectStyles } from "./select-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SelectLabelProps = $props()
  const styles = useSelectStyles()
</script>

<Select.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
