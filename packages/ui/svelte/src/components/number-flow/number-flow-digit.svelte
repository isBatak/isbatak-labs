<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberFlow } from "./number-flow-parts"

  export type NumberFlowDigitProps = ComponentProps<typeof NumberFlow.Digit> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberFlowStyles } from "./number-flow-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberFlowDigitProps = $props()
  const styles = useNumberFlowStyles()
</script>

<NumberFlow.Digit bind:ref {...props} data-slot="digit" class={[!unstyled && styles().digit, className]} />
