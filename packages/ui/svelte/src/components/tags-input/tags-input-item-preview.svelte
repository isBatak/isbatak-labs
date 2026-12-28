<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TagsInput } from "./tags-input-parts"

  export type TagsInputItemPreviewProps = ComponentProps<typeof TagsInput.ItemPreview> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useTagsInputStyles } from "./tags-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TagsInputItemPreviewProps = $props()
  const styles = useTagsInputStyles()
</script>

<TagsInput.ItemPreview
  bind:ref
  {...props}
  data-slot="itemPreview"
  class={[!unstyled && styles().itemPreview, className]}
/>
