<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Progress } from "./progress-parts"

  export type ProgressLabelProps = ComponentProps<typeof Progress.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useProgressStyles } from "./progress-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ProgressLabelProps = $props()
  const styles = useProgressStyles()
</script>

<Progress.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
