<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TagsInput } from "./tags-input-parts"

  export type TagsInputLabelProps = ComponentProps<typeof TagsInput.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTagsInputStyles } from "./tags-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TagsInputLabelProps = $props()
  const styles = useTagsInputStyles()
</script>

<TagsInput.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
