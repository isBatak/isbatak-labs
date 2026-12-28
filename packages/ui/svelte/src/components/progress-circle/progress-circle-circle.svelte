<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ProgressCircle } from "./progress-circle-parts"

  export type ProgressCircleCircleProps = ComponentProps<typeof ProgressCircle.Circle> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useProgressCircleStyles } from "./progress-circle-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ProgressCircleCircleProps = $props()
  const styles = useProgressCircleStyles()
</script>

<ProgressCircle.Circle bind:ref {...props} data-slot="circle" class={[!unstyled && styles().circle, className]} />
