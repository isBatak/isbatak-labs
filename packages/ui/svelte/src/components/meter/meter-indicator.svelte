<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Meter } from "./meter-parts"

  export type MeterIndicatorProps = ComponentProps<typeof Meter.Indicator> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useMeterStyles } from "./meter-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MeterIndicatorProps = $props()
  const styles = useMeterStyles()
</script>

<Meter.Indicator bind:ref {...props} data-slot="indicator" class={[!unstyled && styles().indicator, className]} />
