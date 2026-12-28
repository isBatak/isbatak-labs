<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Progress } from "./progress-parts"

  export type ProgressRangeProps = ComponentProps<typeof Progress.Range> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useProgressStyles } from "./progress-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ProgressRangeProps = $props()
  const styles = useProgressStyles()
</script>

<Progress.Range bind:ref {...props} data-slot="range" class={[!unstyled && styles().range, className]} />
