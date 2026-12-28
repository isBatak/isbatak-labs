<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RatingGroup } from "./rating-group-parts"

  export type RatingGroupItemProps = ComponentProps<typeof RatingGroup.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useRatingGroupStyles } from "./rating-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RatingGroupItemProps = $props()
  const styles = useRatingGroupStyles()
</script>

<RatingGroup.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
