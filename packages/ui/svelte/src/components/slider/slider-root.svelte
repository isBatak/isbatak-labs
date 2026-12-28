<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Slider } from "./slider-parts"
  import { slider, type SliderVariantProps } from "@isbatak/panda-ds/recipes"

  export type SliderRootProps = ComponentProps<typeof Slider.Root> &
    SliderVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideSliderStyles } from "./slider-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), value = $bindable(), unstyled, class: className, ...props }: SliderRootProps = $props()
  const [variantProps, localProps] = $derived(slider.splitVariantProps(props))
  const styles = $derived(slider(variantProps))
  provideSliderStyles(() => styles)
</script>

<Slider.Root
  bind:ref
  bind:value
  orientation={typeof variantProps.orientation === "string" ? variantProps.orientation : undefined}
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
