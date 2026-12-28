<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectContentProps = ComponentProps<typeof Select.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSelectAlignItemWithTrigger, useSelectStyles } from "./select-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SelectContentProps = $props()
  const styles = useSelectStyles()
  const alignItemWithTrigger = useSelectAlignItemWithTrigger()
</script>

<Select.Content
  bind:ref
  data-align-item-with-trigger={alignItemWithTrigger() ? "" : undefined}
  {...props}
  data-slot="content"
  class={[!unstyled && styles().content, className]}
/>
