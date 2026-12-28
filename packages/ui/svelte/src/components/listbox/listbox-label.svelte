<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Listbox } from "./listbox-parts"

  export type ListboxLabelProps = ComponentProps<typeof Listbox.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useListboxStyles } from "./listbox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ListboxLabelProps = $props()
  const styles = useListboxStyles()
</script>

<Listbox.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
