<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TagsInput } from "./tags-input-parts"

  export type TagsInputItemDeleteTriggerProps = ComponentProps<typeof TagsInput.ItemRemoveTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useTagsInputStyles } from "./tags-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TagsInputItemDeleteTriggerProps = $props()
  const styles = useTagsInputStyles()
</script>

<TagsInput.ItemRemoveTrigger
  bind:ref
  {...props}
  data-slot="itemDeleteTrigger"
  class={[!unstyled && styles().itemDeleteTrigger, className]}
/>
