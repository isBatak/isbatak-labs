<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "../combobox/combobox-parts"

  export type CommandItemGroupProps = Omit<ComponentProps<typeof Combobox.ItemGroup>, "id"> & {
    id?: string | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useCommandStyles } from "./command-context"

  const uid = $props.id()
  let { ref = $bindable(null), id = uid, unstyled, class: className, ...props }: CommandItemGroupProps = $props()
  const styles = useCommandStyles()
</script>

<Combobox.ItemGroup
  bind:ref
  {id}
  {...props}
  data-slot="itemGroup"
  class={[!unstyled && styles().itemGroup, className]}
/>
