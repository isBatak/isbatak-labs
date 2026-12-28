<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TagsInput } from "./tags-input-parts"

  export type TagsInputInputProps = ComponentProps<typeof TagsInput.Input> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTagsInputStyles } from "./tags-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TagsInputInputProps = $props()
  const styles = useTagsInputStyles()
</script>

<TagsInput.Input bind:ref {...props} data-slot="input" class={[!unstyled && styles().input, className]} />
