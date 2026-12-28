<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "./combobox-parts"

  export type ComboboxListProps = ComponentProps<typeof Combobox.List> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useComboboxStyles } from "./combobox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ComboboxListProps = $props()
  const styles = useComboboxStyles()
</script>

<Combobox.List bind:ref {...props} data-slot="list" class={[!unstyled && styles().list, className]} />
