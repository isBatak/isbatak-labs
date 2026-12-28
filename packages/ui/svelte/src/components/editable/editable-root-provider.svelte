<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Editable } from "./editable-parts.svelte"
  import { editable, type EditableVariantProps } from "@isbatak/panda-ds/recipes"

  export type EditableRootProviderProps = ComponentProps<typeof Editable.RootProvider> &
    EditableVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideEditableStyles } from "./editable-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: EditableRootProviderProps = $props()
  const [variantProps, localProps] = $derived(editable.splitVariantProps(props))
  const styles = $derived(editable(variantProps))
  provideEditableStyles(() => styles)
</script>

<Editable.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
