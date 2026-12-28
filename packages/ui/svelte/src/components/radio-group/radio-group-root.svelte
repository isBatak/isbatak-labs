<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "./radio-group-parts.svelte"
  import { type RadioGroupVariantProps, radioGroup } from "@isbatak/panda-ds/recipes"

  export type RadioGroupRootProps = ComponentProps<typeof RadioGroup.Root> &
    RadioGroupVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideRadioGroupStyles } from "./radio-group-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value = $bindable(),
    unstyled,
    class: className,
    ...props
  }: RadioGroupRootProps = $props()
  const [variantProps, localProps] = $derived(radioGroup.splitVariantProps(props))
  const styles = $derived(radioGroup(variantProps))
  provideRadioGroupStyles(() => styles)
</script>

<RadioGroup.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
