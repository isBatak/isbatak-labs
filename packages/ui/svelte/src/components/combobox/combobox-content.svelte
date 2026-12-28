<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "./combobox-parts"

  export type ComboboxContentProps = ComponentProps<typeof Combobox.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useComboboxStyles } from "./combobox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ComboboxContentProps = $props()
  const styles = useComboboxStyles()
</script>

<Combobox.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
