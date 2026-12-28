<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TagsInput } from "./tags-input-parts"
  import { tagsInput, type TagsInputVariantProps } from "@isbatak/panda-ds/recipes"

  export type TagsInputRootProps = ComponentProps<typeof TagsInput.Root> &
    TagsInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideTagsInputStyles } from "./tags-input-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value = $bindable(),
    inputValue = $bindable(),
    unstyled,
    class: className,
    ...props
  }: TagsInputRootProps = $props()
  const [variantProps, localProps] = $derived(tagsInput.splitVariantProps(props))
  const styles = $derived(tagsInput(variantProps))
  provideTagsInputStyles(() => styles)
</script>

<TagsInput.Root
  bind:ref
  bind:value
  bind:inputValue
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
