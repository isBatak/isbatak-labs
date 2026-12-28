<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Timer } from "./timer-parts"

  export type TimerSeparatorProps = ComponentProps<typeof Timer.Separator> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTimerStyles } from "./timer-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TimerSeparatorProps = $props()
  const styles = useTimerStyles()
</script>

<Timer.Separator bind:ref {...props} data-slot="separator" class={[!unstyled && styles().separator, className]} />
