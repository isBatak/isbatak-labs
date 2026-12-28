<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "../radio-group/radio-group-parts.svelte"
  import { radioCard, type RadioCardVariantProps } from "@isbatak/panda-ds/recipes"

  export type RadioCardRootProps = ComponentProps<typeof RadioGroup.Root> &
    RadioCardVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideRadioCardStyles } from "./radio-card-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value = $bindable(),
    unstyled,
    class: className,
    ...props
  }: RadioCardRootProps = $props()
  const [variantProps, localProps] = $derived(radioCard.splitVariantProps(props))
  const styles = $derived(radioCard(variantProps))
  provideRadioCardStyles(() => styles)
</script>

<RadioGroup.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
