<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberFlow } from "./number-flow-parts"

  export type NumberFlowValueTextProps = ComponentProps<typeof NumberFlow.ValueText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberFlowStyles } from "./number-flow-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: NumberFlowValueTextProps = $props()
  const styles = useNumberFlowStyles()
  const scope = NumberFlow.useContext()!
</script>

<NumberFlow.ValueText bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>{#if children}{@render children()}{:else}{scope.api.announcedValueText}{/if}</NumberFlow.ValueText>
