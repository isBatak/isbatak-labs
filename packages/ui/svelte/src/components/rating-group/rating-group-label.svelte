<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RatingGroup } from "./rating-group-parts"

  export type RatingGroupLabelProps = ComponentProps<typeof RatingGroup.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useRatingGroupStyles } from "./rating-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RatingGroupLabelProps = $props()
  const styles = useRatingGroupStyles()
</script>

<RatingGroup.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
