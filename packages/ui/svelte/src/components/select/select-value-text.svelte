<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectValueTextProps = ComponentProps<typeof Select.ValueText> & {
    /** What shows while nothing is selected. */
    placeholder?: string | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useSelectStyles } from "./select-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    placeholder,
    ...props
  }: SelectValueTextProps = $props()
  const styles = useSelectStyles()
  const scope = Select.useContext()!
</script>

<Select.ValueText bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>
  {#if children}{@render children()}{:else}{scope.api.valueAsString || placeholder}{/if}
</Select.ValueText>
