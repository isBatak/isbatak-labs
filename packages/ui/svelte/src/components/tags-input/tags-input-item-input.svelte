<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TagsInput } from "./tags-input-parts"

  export type TagsInputItemInputProps = ComponentProps<typeof TagsInput.ItemInput> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTagsInputStyles } from "./tags-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TagsInputItemInputProps = $props()
  const styles = useTagsInputStyles()
</script>

<TagsInput.ItemInput bind:ref {...props} data-slot="itemInput" class={[!unstyled && styles().itemInput, className]} />
