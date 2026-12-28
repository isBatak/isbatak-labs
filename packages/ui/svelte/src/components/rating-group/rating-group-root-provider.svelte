<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RatingGroup } from "./rating-group-parts"
  import { ratingGroup, type RatingGroupVariantProps } from "@isbatak/panda-ds/recipes"

  export type RatingGroupRootProviderProps = ComponentProps<typeof RatingGroup.RootProvider> &
    RatingGroupVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideRatingGroupStyles } from "./rating-group-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RatingGroupRootProviderProps = $props()
  const [variantProps, localProps] = $derived(ratingGroup.splitVariantProps(props))
  const styles = $derived(ratingGroup(variantProps))
  provideRatingGroupStyles(() => styles)
</script>

<RatingGroup.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
