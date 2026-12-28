<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "./number-input-parts"

  export type NumberInputValueTextProps = ComponentProps<typeof NumberInput.ValueText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberInputStyles } from "./number-input-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: NumberInputValueTextProps = $props()
  const styles = useNumberInputStyles()
  const numberInput = NumberInput.useContext()!
</script>

<NumberInput.ValueText bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>
  {#if children}{@render children()}{:else}{numberInput.api.formattedValue}{/if}
</NumberInput.ValueText>
