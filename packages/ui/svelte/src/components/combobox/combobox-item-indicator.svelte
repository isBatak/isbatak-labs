<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "./combobox-parts"

  export type ComboboxItemIndicatorProps = ComponentProps<typeof Combobox.ItemIndicator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { useComboboxStyles } from "./combobox-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: ComboboxItemIndicatorProps = $props()
  const styles = useComboboxStyles()
</script>

<Combobox.ItemIndicator
  bind:ref
  {...props}
  data-slot="itemIndicator"
  class={[!unstyled && styles().itemIndicator, className]}
>
  {#if children}{@render children()}{:else}<Icon name="check" />{/if}
</Combobox.ItemIndicator>
