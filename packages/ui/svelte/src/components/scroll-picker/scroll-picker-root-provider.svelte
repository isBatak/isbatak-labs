<script module lang="ts">
  import { scrollPicker, type ScrollPickerVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { ScrollPicker } from "./scroll-picker-parts"

  export type ScrollPickerRootProviderProps = ComponentProps<typeof ScrollPicker.RootProvider> &
    ScrollPickerVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideScrollPickerStyles } from "./scroll-picker-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    ...props
  }: ScrollPickerRootProviderProps = $props()
  const [variantProps, localProps] = $derived(scrollPicker.splitVariantProps(props))
  const styles = $derived(scrollPicker(variantProps))
  provideScrollPickerStyles(() => styles)
</script>

<ScrollPicker.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
