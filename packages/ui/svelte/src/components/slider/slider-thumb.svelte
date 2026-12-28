<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Slider } from "./slider-parts"

  export type SliderThumbProps = ComponentProps<typeof Slider.Thumb> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { isFocusVisible, trackFocusVisible } from "@zag-js/dom-query/focus-visible"
  import { onMount } from "svelte"
  import { useSliderStyles } from "./slider-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SliderThumbProps = $props()
  const styles = useSliderStyles()
  let focusVisible = $state(false)

  onMount(() => {
    const update = () => {
      focusVisible = isFocusVisible()
    }
    update()
    return trackFocusVisible({ onChange: update })
  })
</script>

<Slider.Thumb
  bind:ref
  data-focus-visible={focusVisible ? "" : undefined}
  {...props}
  data-slot="thumb"
  class={[!unstyled && styles().thumb, className]}
/>
