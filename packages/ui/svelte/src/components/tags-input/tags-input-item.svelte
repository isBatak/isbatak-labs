<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TagsInput } from "./tags-input-parts"

  export type TagsInputItemProps = ComponentProps<typeof TagsInput.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTagsInputStyles } from "./tags-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TagsInputItemProps = $props()
  const styles = useTagsInputStyles()
</script>

<TagsInput.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
