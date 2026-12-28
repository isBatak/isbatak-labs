<script module lang="ts">
  import { select, type SelectVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectRootProviderProps = ComponentProps<typeof Select.RootProvider> &
    SelectVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideSelectAlignItemWithTrigger, provideSelectStyles } from "./select-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SelectRootProviderProps = $props()
  const [variantProps, localProps] = $derived(select.splitVariantProps(props))
  const styles = $derived(select(variantProps))
  provideSelectStyles(() => styles)
  provideSelectAlignItemWithTrigger(() => false)
</script>

<Select.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
