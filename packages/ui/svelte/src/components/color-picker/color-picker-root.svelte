<script module lang="ts">
  import { colorPicker, type ColorPickerVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerRootProps = ComponentProps<typeof ColorPicker.Root> &
    ColorPickerVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideColorPickerStyles } from "./color-picker-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    open = $bindable(),
    format = $bindable(),
    unstyled,
    class: className,
    ...props
  }: ColorPickerRootProps = $props()
  const [variantProps, localProps] = $derived(colorPicker.splitVariantProps(props))
  const styles = $derived(colorPicker(variantProps))
  provideColorPickerStyles(() => styles)
</script>

<ColorPicker.Root
  bind:ref
  bind:value
  bind:open
  bind:format
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
