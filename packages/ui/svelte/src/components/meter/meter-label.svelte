<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Meter } from "./meter-parts"

  export type MeterLabelProps = ComponentProps<typeof Meter.Label> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useMeterStyles } from "./meter-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MeterLabelProps = $props()
  const styles = useMeterStyles()
</script>

<Meter.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
