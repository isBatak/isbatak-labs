<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ToggleGroup } from "./toggle-group-parts"

  export type ToggleGroupItemProps = ComponentProps<typeof ToggleGroup.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useToggleGroupStyles } from "./toggle-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ToggleGroupItemProps = $props()
  const styles = useToggleGroupStyles()
</script>

<ToggleGroup.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
