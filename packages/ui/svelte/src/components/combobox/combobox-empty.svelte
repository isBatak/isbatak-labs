<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "./combobox-parts"

  export type ComboboxEmptyProps = ComponentProps<typeof Combobox.Empty> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useComboboxStyles } from "./combobox-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: ComboboxEmptyProps = $props()
  const styles = useComboboxStyles()
  const scope = Combobox.useContext()!
</script>

<Combobox.Empty bind:ref {...props} data-slot="empty" class={[!unstyled && styles().empty, className]}>
  {#if scope.api.collection.size === 0}{@render children?.()}{/if}
</Combobox.Empty>
