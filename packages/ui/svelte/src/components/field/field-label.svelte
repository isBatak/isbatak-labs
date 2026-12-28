<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Field } from "./field-parts"

  export type FieldLabelProps = ComponentProps<typeof Field.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useFieldStyles } from "./field-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FieldLabelProps = $props()
  const styles = useFieldStyles()
</script>

<Field.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
