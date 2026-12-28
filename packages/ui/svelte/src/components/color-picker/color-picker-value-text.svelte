<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ColorPicker, type parseColor } from "./color-picker-parts"

  type StringFormat = Parameters<ReturnType<typeof parseColor>["toString"]>[0]

  export type ColorPickerValueTextProps = ComponentProps<typeof ColorPicker.ValueText> & {
    /** The format to show the color in. Defaults to the picker's. */
    format?: StringFormat | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useColorPickerStyles } from "./color-picker-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    format,
    ...props
  }: ColorPickerValueTextProps = $props()
  const styles = useColorPickerStyles()
  const scope = ColorPicker.useContext()!
</script>

<ColorPicker.ValueText bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>
  {#if children}
    {@render children()}
  {:else}
    {format ? scope.api.value.toString(format) : scope.api.valueAsString}
  {/if}
</ColorPicker.ValueText>
