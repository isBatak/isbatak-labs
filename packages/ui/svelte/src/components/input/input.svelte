<script module lang="ts">
  import { Field } from "@ark-ui/svelte/field"
  import type { InputVariantProps } from "@isbatak/panda-ds/recipes"

  export type InputProps = Omit<Field.InputProps, "size"> & InputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { input } from "@isbatak/panda-ds/recipes"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), value = $bindable(), unstyled, class: className, ...props }: InputProps = $props()
  const [variantProps, localProps] = $derived(input.splitVariantProps(props))
</script>

<Field.Input bind:ref bind:value {...localProps} {...attachments(props)} class={[!unstyled && input(variantProps), className]} />
