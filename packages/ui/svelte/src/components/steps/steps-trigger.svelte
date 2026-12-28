<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Steps } from "./steps-parts"

  export type StepsTriggerProps = ComponentProps<typeof Steps.Trigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useStepsStyles } from "./steps-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: StepsTriggerProps = $props()
  const styles = useStepsStyles()
</script>

<Steps.Trigger bind:ref {...props} data-slot="trigger" class={[!unstyled && styles().trigger, className]} />
