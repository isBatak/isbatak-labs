<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Meter } from "./meter-parts"

  export type MeterTrackProps = ComponentProps<typeof Meter.Track> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useMeterStyles } from "./meter-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: MeterTrackProps = $props()
  const styles = useMeterStyles()
</script>

<Meter.Track bind:ref {...props} data-slot="track" class={[!unstyled && styles().track, className]} />
