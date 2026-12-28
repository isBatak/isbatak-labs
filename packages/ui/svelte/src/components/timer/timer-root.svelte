<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Timer } from "./timer-parts"
  import { timer, type TimerVariantProps } from "@isbatak/panda-ds/recipes"

  export type TimerRootProps = ComponentProps<typeof Timer.Root> &
    TimerVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideTimerStyles } from "./timer-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TimerRootProps = $props()
  const [variantProps, localProps] = $derived(timer.splitVariantProps(props))
  const styles = $derived(timer(variantProps))
  provideTimerStyles(() => styles)
</script>

<Timer.Root
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
