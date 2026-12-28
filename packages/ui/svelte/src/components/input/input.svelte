<script module lang="ts">
  import type { InputVariantProps } from "@isbatak/panda-ds/recipes"
  import FieldInput, { type FieldInputProps } from "../field/field-input.svelte"

  export type InputProps = Omit<FieldInputProps, "size"> & InputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { input } from "@isbatak/panda-ds/recipes"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), value = $bindable(), unstyled, class: className, ...props }: InputProps = $props()
  const [variantProps, localProps] = $derived(input.splitVariantProps(props))
</script>

<FieldInput
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  class={[!unstyled && input(variantProps), className]}
/>
