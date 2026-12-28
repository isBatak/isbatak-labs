<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "../combobox/combobox-parts"

  export type CommandEmptyProps = ComponentProps<typeof Combobox.Empty> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCommandContext, useCommandStyles } from "./command-context"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: CommandEmptyProps = $props()
  const styles = useCommandStyles()
  const context = useCommandContext()
  const scope = Combobox.useContext()!
</script>

{#if !context.loading}
  <Combobox.Empty bind:ref {...props} data-slot="empty" class={[!unstyled && styles().empty, className]}>
  {#if scope.api.collection.size === 0}{@render children?.()}{/if}
</Combobox.Empty>
{/if}
