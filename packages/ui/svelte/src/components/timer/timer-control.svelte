<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Timer } from "./timer-parts"

  export type TimerControlProps = ComponentProps<typeof Timer.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTimerStyles } from "./timer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TimerControlProps = $props()
  const styles = useTimerStyles()
</script>

<Timer.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
