<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { AngleSlider } from "./angle-slider-parts"
  import { angleSlider, type AngleSliderVariantProps } from "@isbatak/panda-ds/recipes"

  export type AngleSliderRootProps = ComponentProps<typeof AngleSlider.Root> &
    AngleSliderVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideAngleSliderStyles } from "./angle-slider-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value = $bindable(),
    unstyled,
    class: className,
    ...props
  }: AngleSliderRootProps = $props()
  const [variantProps, localProps] = $derived(angleSlider.splitVariantProps(props))
  const styles = $derived(angleSlider(variantProps))
  provideAngleSliderStyles(() => styles)
</script>

<AngleSlider.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
