<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectItemGroupProps = Omit<ComponentProps<typeof Select.ItemGroup>, "id"> & {
    id?: string | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useSelectStyles } from "./select-styles"

  const uid = $props.id()
  let { ref = $bindable(null), id = uid, unstyled, class: className, ...props }: SelectItemGroupProps = $props()
  const styles = useSelectStyles()
</script>

<Select.ItemGroup bind:ref {id} {...props} data-slot="itemGroup" class={[!unstyled && styles().itemGroup, className]} />
