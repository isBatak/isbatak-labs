<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "../combobox/combobox-parts"

  export type CommandItemGroupLabelProps = ComponentProps<typeof Combobox.ItemGroupLabel> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useCommandStyles } from "./command-context"

  let { ref = $bindable(null), unstyled, class: className, ...props }: CommandItemGroupLabelProps = $props()
  const styles = useCommandStyles()
</script>

<Combobox.ItemGroupLabel
  bind:ref
  {...props}
  data-slot="itemGroupLabel"
  class={[!unstyled && styles().itemGroupLabel, className]}
/>
