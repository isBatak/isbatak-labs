<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Listbox } from "./listbox-parts"

  export type ListboxInputProps = ComponentProps<typeof Listbox.Input> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useListboxStyles } from "./listbox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ListboxInputProps = $props()
  const styles = useListboxStyles()
</script>

<Listbox.Input bind:ref {...props} data-slot="input" class={[!unstyled && styles().input, className]} />
