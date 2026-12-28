<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Listbox } from "./listbox-parts"

  export type ListboxContentProps = ComponentProps<typeof Listbox.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useListboxStyles } from "./listbox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ListboxContentProps = $props()
  const styles = useListboxStyles()
</script>

<Listbox.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
