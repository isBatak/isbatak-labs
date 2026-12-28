<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Field } from "./field-parts"
  import { type FieldVariantProps, field } from "@isbatak/panda-ds/recipes"

  export type FieldRootProps = ComponentProps<typeof Field.Root> &
    FieldVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideFieldStyles } from "./field-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FieldRootProps = $props()
  const [variantProps, localProps] = $derived(field.splitVariantProps(props))
  const styles = $derived(field(variantProps))
  provideFieldStyles(() => styles)
</script>

<Field.Root
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
