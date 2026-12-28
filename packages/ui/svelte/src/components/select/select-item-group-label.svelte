<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectItemGroupLabelProps = ComponentProps<typeof Select.ItemGroupLabel> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useSelectStyles } from "./select-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SelectItemGroupLabelProps = $props()
  const styles = useSelectStyles()
</script>

<Select.ItemGroupLabel
  bind:ref
  {...props}
  data-slot="itemGroupLabel"
  class={[!unstyled && styles().itemGroupLabel, className]}
/>
