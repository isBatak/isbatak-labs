<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Field } from "./field-parts"

  export type FieldErrorTextProps = ComponentProps<typeof Field.ErrorText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useFieldStyles } from "./field-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FieldErrorTextProps = $props()
  const styles = useFieldStyles()
</script>

<Field.ErrorText bind:ref {...props} data-slot="errorText" class={[!unstyled && styles().errorText, className]} />
