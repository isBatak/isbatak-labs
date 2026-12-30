<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberFlow } from "./number-flow-parts"

  export type NumberFlowSymbolProps = ComponentProps<typeof NumberFlow.Symbol> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberFlowStyles } from "./number-flow-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: NumberFlowSymbolProps = $props()
  const styles = useNumberFlowStyles()
</script>

<NumberFlow.Symbol bind:ref {...props} data-slot="symbol" class={[!unstyled && styles().symbol, className]} />
