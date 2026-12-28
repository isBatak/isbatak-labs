<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TagsInput } from "./tags-input-parts"

  export type TagsInputHiddenInputProps = ComponentProps<typeof TagsInput.HiddenInput>
</script>

<script lang="ts">
  let { ref = $bindable(null), ...props }: TagsInputHiddenInputProps = $props()
  const tagsInput = TagsInput.useContext()!
</script>

<TagsInput.HiddenInput bind:ref {...props} />
{#each tagsInput.api.value as value, index (index)}
  <TagsInput.HiddenInput {value} />
{/each}
