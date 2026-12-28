<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Listbox } from "./listbox-parts"

  export type ListboxItemTextProps = ComponentProps<typeof Listbox.ItemText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useListboxStyles } from "./listbox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ListboxItemTextProps = $props()
  const styles = useListboxStyles()
</script>

<Listbox.ItemText bind:ref {...props} data-slot="itemText" class={[!unstyled && styles().itemText, className]} />
