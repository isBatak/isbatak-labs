<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ProgressCircle } from "./progress-circle-parts"

  export type ProgressCircleLabelProps = ComponentProps<typeof ProgressCircle.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useProgressCircleStyles } from "./progress-circle-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ProgressCircleLabelProps = $props()
  const styles = useProgressCircleStyles()
</script>

<ProgressCircle.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
