<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ProgressCircle } from "./progress-circle-parts"

  export type ProgressCircleTrackProps = ComponentProps<typeof ProgressCircle.CircleTrack> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useProgressCircleStyles } from "./progress-circle-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ProgressCircleTrackProps = $props()
  const styles = useProgressCircleStyles()
</script>

<ProgressCircle.CircleTrack bind:ref {...props} data-slot="circleTrack" class={[!unstyled && styles().circleTrack, className]} />
