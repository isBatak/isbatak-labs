<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RatingGroup } from "./rating-group-parts"
  import { ratingGroup, type RatingGroupVariantProps } from "@isbatak/panda-ds/recipes"

  export type RatingGroupRootProps = ComponentProps<typeof RatingGroup.Root> &
    RatingGroupVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideRatingGroupStyles } from "./rating-group-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value = $bindable(),
    unstyled,
    class: className,
    ...props
  }: RatingGroupRootProps = $props()
  const [variantProps, localProps] = $derived(ratingGroup.splitVariantProps(props))
  const styles = $derived(ratingGroup(variantProps))
  provideRatingGroupStyles(() => styles)
</script>

<RatingGroup.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
