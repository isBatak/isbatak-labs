<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Timer } from "./timer-parts"

  export type TimerActionTriggerProps = ComponentProps<typeof Timer.ActionTrigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTimerStyles } from "./timer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TimerActionTriggerProps = $props()
  const styles = useTimerStyles()
</script>

<Timer.ActionTrigger
  bind:ref
  {...props}
  data-slot="actionTrigger"
  class={[!unstyled && styles().actionTrigger, className]}
/>
