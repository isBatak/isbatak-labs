<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Steps } from "./steps-parts"

  export type StepsPrevTriggerProps = ComponentProps<typeof Steps.PreviousTrigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useStepsStyles } from "./steps-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: StepsPrevTriggerProps = $props()
  const styles = useStepsStyles()
</script>

<Steps.PreviousTrigger
  bind:ref
  {...props}
  data-slot="prevTrigger"
  class={[!unstyled && styles().prevTrigger, className]}
/>
