<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "./combobox-parts"

  export type ComboboxControlProps = ComponentProps<typeof Combobox.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useComboboxStyles } from "./combobox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ComboboxControlProps = $props()
  const styles = useComboboxStyles()
</script>

<Combobox.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
