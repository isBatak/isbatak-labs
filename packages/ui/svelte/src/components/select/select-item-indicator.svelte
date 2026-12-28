<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectItemIndicatorProps = ComponentProps<typeof Select.ItemIndicator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { useSelectStyles } from "./select-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: SelectItemIndicatorProps = $props()
  const styles = useSelectStyles()
</script>

<Select.ItemIndicator
  bind:ref
  {...props}
  data-slot="itemIndicator"
  class={[!unstyled && styles().itemIndicator, className]}
>
  {#if children}{@render children()}{:else}<Icon name="check" />{/if}
</Select.ItemIndicator>
