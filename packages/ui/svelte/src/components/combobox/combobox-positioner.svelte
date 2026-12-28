<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "./combobox-parts"

  export type ComboboxPositionerProps = ComponentProps<typeof Combobox.Positioner> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useComboboxStyles } from "./combobox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ComboboxPositionerProps = $props()
  const styles = useComboboxStyles()
</script>

<Combobox.Positioner bind:ref {...props} data-slot="positioner" class={[!unstyled && styles().positioner, className]} />
