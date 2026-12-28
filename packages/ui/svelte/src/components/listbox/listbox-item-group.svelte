<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Listbox } from "./listbox-parts"

  export type ListboxItemGroupProps = Omit<ComponentProps<typeof Listbox.ItemGroup>, "id"> & {
    id?: string | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useListboxStyles } from "./listbox-styles"

  const uid = $props.id()
  let { ref = $bindable(null), id = uid, unstyled, class: className, ...props }: ListboxItemGroupProps = $props()
  const styles = useListboxStyles()
</script>

<Listbox.ItemGroup
  bind:ref
  {id}
  {...props}
  data-slot="itemGroup"
  class={[!unstyled && styles().itemGroup, className]}
/>
