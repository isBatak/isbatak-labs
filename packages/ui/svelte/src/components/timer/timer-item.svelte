<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Timer } from "./timer-parts"

  export type TimerItemProps = ComponentProps<typeof Timer.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTimerStyles } from "./timer-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: TimerItemProps = $props()
  const styles = useTimerStyles()
  const timer = Timer.useContext()!
</script>

<Timer.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]}>
  {#if children}{@render children()}{:else}{timer.api.formattedTime[props.type]}{/if}
</Timer.Item>
