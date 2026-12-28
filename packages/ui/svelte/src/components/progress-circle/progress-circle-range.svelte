<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ProgressCircle } from "./progress-circle-parts"

  export type ProgressCircleRangeProps = ComponentProps<typeof ProgressCircle.CircleRange> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useProgressCircleStyles } from "./progress-circle-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ProgressCircleRangeProps = $props()
  const styles = useProgressCircleStyles()
</script>

<ProgressCircle.CircleRange bind:ref {...props} data-slot="circleRange" class={[!unstyled && styles().circleRange, className]} />
