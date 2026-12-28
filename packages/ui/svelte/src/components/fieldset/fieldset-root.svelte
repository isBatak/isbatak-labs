<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Fieldset } from "./fieldset-parts"
  import { type FieldsetVariantProps, fieldset } from "@isbatak/panda-ds/recipes"

  export type FieldsetRootProps = ComponentProps<typeof Fieldset.Root> &
    FieldsetVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideFieldsetStyles } from "./fieldset-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FieldsetRootProps = $props()
  const [variantProps, localProps] = $derived(fieldset.splitVariantProps(props))
  const styles = $derived(fieldset(variantProps))
  provideFieldsetStyles(() => styles)
</script>

<Fieldset.Root
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
