<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { AngleSlider } from "./angle-slider-parts"

  export type AngleSliderValueTextProps = ComponentProps<typeof AngleSlider.ValueText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAngleSliderStyles } from "./angle-slider-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: AngleSliderValueTextProps = $props()
  const styles = useAngleSliderStyles()
  const angleSlider = AngleSlider.useContext()!
</script>

<AngleSlider.ValueText bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>
  {#if children}
    {@render children()}
  {:else}
    {angleSlider.api.value}°
  {/if}
</AngleSlider.ValueText>
