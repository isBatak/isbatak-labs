<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TagsInput } from "./tags-input-parts"

  export type TagsInputControlProps = ComponentProps<typeof TagsInput.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTagsInputStyles } from "./tags-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TagsInputControlProps = $props()
  const styles = useTagsInputStyles()
</script>

<TagsInput.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
