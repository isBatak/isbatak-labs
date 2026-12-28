<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "./radio-group-parts.svelte"

  export type RadioGroupItemControlProps = ComponentProps<typeof RadioGroup.ItemControl> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useRadioGroupStyles } from "./radio-group-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: RadioGroupItemControlProps = $props()
  const styles = useRadioGroupStyles()
  const item = RadioGroup.useItemContext()
</script>

<RadioGroup.ItemControl
  bind:ref
  {...props}
  data-slot="itemControl"
  class={[!unstyled && styles().itemControl, className]}
>
  {#if children}{@render children()}{:else if item.current.checked}<span class="dot"></span>{/if}
</RadioGroup.ItemControl>
