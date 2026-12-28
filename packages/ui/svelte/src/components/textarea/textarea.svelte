<script module lang="ts">
  import type { TextareaVariantProps } from "@isbatak/panda-ds/recipes"
  import FieldTextarea, { type FieldTextareaProps } from "../field/field-textarea.svelte"

  export type TextareaProps = FieldTextareaProps & TextareaVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { textarea } from "@isbatak/panda-ds/recipes"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), value = $bindable(), unstyled, class: className, ...props }: TextareaProps = $props()
  const [variantProps, localProps] = $derived(textarea.splitVariantProps(props))
</script>

<FieldTextarea
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  class={[!unstyled && textarea(variantProps), className]}
/>
