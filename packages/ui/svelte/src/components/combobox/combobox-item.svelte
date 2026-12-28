<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "./combobox-parts"

  export type ComboboxItemProps = ComponentProps<typeof Combobox.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useComboboxStyles } from "./combobox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ComboboxItemProps = $props()
  const styles = useComboboxStyles()
</script>

<Combobox.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
