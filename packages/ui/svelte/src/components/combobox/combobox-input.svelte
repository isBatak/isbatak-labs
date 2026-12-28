<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "./combobox-parts"

  export type ComboboxInputProps = ComponentProps<typeof Combobox.Input> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useComboboxStyles } from "./combobox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ComboboxInputProps = $props()
  const styles = useComboboxStyles()
</script>

<Combobox.Input bind:ref {...props} data-slot="input" class={[!unstyled && styles().input, className]} />
