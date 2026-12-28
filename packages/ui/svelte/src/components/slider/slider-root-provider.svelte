<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Slider } from "./slider-parts"
  import { slider, type SliderVariantProps } from "@isbatak/panda-ds/recipes"

  export type SliderRootProviderProps = ComponentProps<typeof Slider.RootProvider> &
    SliderVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideSliderStyles } from "./slider-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SliderRootProviderProps = $props()
  const [variantProps, localProps] = $derived(slider.splitVariantProps(props))
  const styles = $derived(slider(variantProps))
  provideSliderStyles(() => styles)
</script>

<Slider.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
