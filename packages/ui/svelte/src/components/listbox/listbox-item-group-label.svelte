<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Listbox } from "./listbox-parts"

  export type ListboxItemGroupLabelProps = ComponentProps<typeof Listbox.ItemGroupLabel> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useListboxStyles } from "./listbox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ListboxItemGroupLabelProps = $props()
  const styles = useListboxStyles()
</script>

<Listbox.ItemGroupLabel
  bind:ref
  {...props}
  data-slot="itemGroupLabel"
  class={[!unstyled && styles().itemGroupLabel, className]}
/>
