<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "../combobox/combobox-parts"

  export type CommandControlProps = ComponentProps<typeof Combobox.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCommandStyles } from "./command-context"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CommandControlProps = $props()
  const styles = useCommandStyles()
</script>

<Combobox.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
