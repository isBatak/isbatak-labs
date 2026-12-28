<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Listbox } from "./listbox-parts"

  export type ListboxValueTextProps = ComponentProps<typeof Listbox.ValueText> & {
    /** What shows while nothing is selected. */
    placeholder?: string | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useListboxStyles } from "./listbox-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    placeholder,
    ...props
  }: ListboxValueTextProps = $props()
  const styles = useListboxStyles()
  const scope = Listbox.useContext()!
</script>

<Listbox.ValueText bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>
  {#if children}{@render children()}{:else}{scope.api.valueAsString || placeholder}{/if}
</Listbox.ValueText>
