<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "../combobox/combobox-parts"

  export type CommandItemProps = ComponentProps<typeof Combobox.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCommandStyles } from "./command-context"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CommandItemProps = $props()
  const styles = useCommandStyles()
</script>

<Combobox.Item bind:ref persistFocus {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
