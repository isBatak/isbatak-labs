<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Fieldset } from "./fieldset-parts"

  export type FieldsetErrorTextProps = ComponentProps<typeof Fieldset.ErrorText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useFieldsetStyles } from "./fieldset-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: FieldsetErrorTextProps = $props()
  const styles = useFieldsetStyles()
</script>

<Fieldset.ErrorText bind:ref {...props} data-slot="errorText" class={[!unstyled && styles().errorText, className]} />
