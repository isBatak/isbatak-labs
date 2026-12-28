<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RatingGroup } from "./rating-group-parts"

  export type RatingGroupControlProps = ComponentProps<typeof RatingGroup.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useRatingGroupStyles } from "./rating-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RatingGroupControlProps = $props()
  const styles = useRatingGroupStyles()
</script>

<RatingGroup.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
