<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "./combobox-parts"

  export type ComboboxItemGroupProps = Omit<ComponentProps<typeof Combobox.ItemGroup>, "id"> & {
    id?: string | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useComboboxStyles } from "./combobox-styles"

  const uid = $props.id()
  let { ref = $bindable(null), id = uid, unstyled, class: className, ...props }: ComboboxItemGroupProps = $props()
  const styles = useComboboxStyles()
</script>

<Combobox.ItemGroup
  bind:ref
  {id}
  {...props}
  data-slot="itemGroup"
  class={[!unstyled && styles().itemGroup, className]}
/>
