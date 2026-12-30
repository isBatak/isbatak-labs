<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberFlow } from "./number-flow-parts"

  export type NumberFlowDigitTrackProps = ComponentProps<typeof NumberFlow.DigitTrack> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberFlowStyles } from "./number-flow-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberFlowDigitTrackProps = $props()
  const styles = useNumberFlowStyles()
</script>

<NumberFlow.DigitTrack bind:ref {...props} data-slot="digitTrack" class={[!unstyled && styles().digitTrack, className]} />
