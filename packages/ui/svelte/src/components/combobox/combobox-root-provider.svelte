<script module lang="ts">
  import { combobox, type ComboboxVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Combobox } from "./combobox-parts"

  export type ComboboxRootProviderProps = ComponentProps<typeof Combobox.RootProvider> &
    ComboboxVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideComboboxStyles } from "./combobox-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ComboboxRootProviderProps = $props()
  const [variantProps, localProps] = $derived(combobox.splitVariantProps(props))
  const styles = $derived(combobox(variantProps))
  provideComboboxStyles(() => styles)
</script>

<Combobox.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
