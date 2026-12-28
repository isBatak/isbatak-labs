<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { AngleSlider } from "./angle-slider-parts"
  import { angleSlider, type AngleSliderVariantProps } from "@isbatak/panda-ds/recipes"

  export type AngleSliderRootProviderProps = ComponentProps<typeof AngleSlider.RootProvider> &
    AngleSliderVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideAngleSliderStyles } from "./angle-slider-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AngleSliderRootProviderProps = $props()
  const [variantProps, localProps] = $derived(angleSlider.splitVariantProps(props))
  const styles = $derived(angleSlider(variantProps))
  provideAngleSliderStyles(() => styles)
</script>

<AngleSlider.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
