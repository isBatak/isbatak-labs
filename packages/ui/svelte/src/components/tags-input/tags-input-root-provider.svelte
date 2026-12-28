<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TagsInput } from "./tags-input-parts"
  import { tagsInput, type TagsInputVariantProps } from "@isbatak/panda-ds/recipes"

  export type TagsInputRootProviderProps = ComponentProps<typeof TagsInput.RootProvider> &
    TagsInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideTagsInputStyles } from "./tags-input-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TagsInputRootProviderProps = $props()
  const [variantProps, localProps] = $derived(tagsInput.splitVariantProps(props))
  const styles = $derived(tagsInput(variantProps))
  provideTagsInputStyles(() => styles)
</script>

<TagsInput.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
