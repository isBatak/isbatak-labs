<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "../combobox/combobox-parts"

  export type CommandLabelProps = ComponentProps<typeof Combobox.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCommandStyles } from "./command-context"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CommandLabelProps = $props()
  const styles = useCommandStyles()
</script>

<Combobox.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
