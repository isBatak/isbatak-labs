<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker } from "./color-picker-parts"

  export type ColorPickerContentProps = ComponentProps<typeof ColorPicker.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ColorPickerContentProps = $props()
  const styles = useColorPickerStyles()
</script>

<ColorPicker.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
