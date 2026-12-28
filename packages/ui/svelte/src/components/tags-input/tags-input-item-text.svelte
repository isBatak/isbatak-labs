<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TagsInput } from "./tags-input-parts"

  export type TagsInputItemTextProps = ComponentProps<typeof TagsInput.ItemText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTagsInputStyles } from "./tags-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TagsInputItemTextProps = $props()
  const styles = useTagsInputStyles()
</script>

<TagsInput.ItemText bind:ref {...props} data-slot="itemText" class={[!unstyled && styles().itemText, className]} />
