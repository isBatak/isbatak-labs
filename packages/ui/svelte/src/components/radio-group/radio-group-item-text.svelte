<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "./radio-group-parts.svelte"

  export type RadioGroupItemTextProps = ComponentProps<typeof RadioGroup.ItemText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useRadioGroupStyles } from "./radio-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RadioGroupItemTextProps = $props()
  const styles = useRadioGroupStyles()
</script>

<RadioGroup.ItemText bind:ref {...props} data-slot="itemText" class={[!unstyled && styles().itemText, className]} />
