<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberFlow } from "./number-flow-parts"

  export type NumberFlowDigitCellProps = ComponentProps<typeof NumberFlow.DigitCell> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberFlowStyles } from "./number-flow-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberFlowDigitCellProps = $props()
  const styles = useNumberFlowStyles()
</script>

<NumberFlow.DigitCell bind:ref {...props} data-slot="digitCell" class={[!unstyled && styles().digitCell, className]} />
