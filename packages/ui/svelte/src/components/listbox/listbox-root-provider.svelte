<script module lang="ts">
  import { listbox, type ListboxVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Listbox } from "./listbox-parts"

  export type ListboxRootProviderProps = ComponentProps<typeof Listbox.RootProvider> &
    ListboxVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideListboxStyles } from "./listbox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ListboxRootProviderProps = $props()
  const [variantProps, localProps] = $derived(listbox.splitVariantProps(props))
  const styles = $derived(listbox(variantProps))
  provideListboxStyles(() => styles)
</script>

<Listbox.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
