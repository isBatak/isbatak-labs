<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectItemProps = ComponentProps<typeof Select.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSelectStyles } from "./select-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SelectItemProps = $props()
  const styles = useSelectStyles()
</script>

<Select.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
