<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Steps } from "./steps-parts"

  export type StepsProgressProps = ComponentProps<typeof Steps.Progress> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useStepsStyles } from "./steps-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: StepsProgressProps = $props()
  const styles = useStepsStyles()
</script>

<Steps.Progress bind:ref {...props} data-slot="progress" class={[!unstyled && styles().progress, className]} />
