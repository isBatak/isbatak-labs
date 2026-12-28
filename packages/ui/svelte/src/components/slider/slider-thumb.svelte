<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Slider } from "./slider-parts"

  export type SliderThumbProps = ComponentProps<typeof Slider.Thumb> & { unstyled?: boolean | undefined }

  function isUnderText(thumb: Element | null) {
    const root = thumb?.closest("[data-slider-root]")
    if (!thumb || !root) return false
    const thumbRect = thumb.getBoundingClientRect()
    return Array.from(root.querySelectorAll("[data-slider-label], [data-slider-value-text]")).some((text) => {
      const rect = text.getBoundingClientRect()
      return (
        thumbRect.left < rect.right &&
        thumbRect.right > rect.left &&
        thumbRect.top < rect.bottom &&
        thumbRect.bottom > rect.top
      )
    })
  }
</script>

<script lang="ts">
  import { isFocusVisible, trackFocusVisible } from "@zag-js/dom-query/focus-visible"
  import { onMount } from "svelte"
  import { useSliderStyles } from "./slider-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SliderThumbProps = $props()
  const styles = useSliderStyles()
  const slider = Slider.useContext()!
  let focusVisible = $state(false)
  let underText = $state(false)

  onMount(() => {
    const update = () => {
      focusVisible = isFocusVisible()
    }
    update()
    return trackFocusVisible({ onChange: update })
  })

  $effect(() => {
    underText = slider.api.value.length > 0 && isUnderText(ref)
  })
</script>

<Slider.Thumb
  bind:ref
  data-focus-visible={focusVisible ? "" : undefined}
  data-under-text={underText ? "" : undefined}
  {...props}
  data-slot="thumb"
  class={[!unstyled && styles().thumb, className]}
/>
