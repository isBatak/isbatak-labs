<script module lang="ts">
  import { colorPicker, type ColorPickerVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerRootProviderProps = ComponentProps<typeof ColorPicker.RootProvider> &
    ColorPickerVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerRootProviderProps = $props()
  const [variantProps, localProps] = $derived(colorPicker.splitVariantProps(props))
  const styles = $derived(colorPicker(variantProps))
  provideColorPickerStyles(() => styles)
</script>

<ColorPicker.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
