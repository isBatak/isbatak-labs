<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Listbox } from "./listbox-parts"

  export type ListboxEmptyProps = ComponentProps<typeof Listbox.Empty> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useListboxStyles } from "./listbox-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: ListboxEmptyProps = $props()
  const styles = useListboxStyles()
  const scope = Listbox.useContext()!
</script>

<Listbox.Empty bind:ref {...props} data-slot="empty" class={[!unstyled && styles().empty, className]}>
  {#if scope.api.collection.size === 0}{@render children?.()}{/if}
</Listbox.Empty>
