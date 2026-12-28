<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "../radio-group/radio-group-parts.svelte"

  export type RadioCardItemTextProps = ComponentProps<typeof RadioGroup.ItemText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useRadioCardStyles } from "./radio-card-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RadioCardItemTextProps = $props()
  const styles = useRadioCardStyles()
</script>

<RadioGroup.ItemText bind:ref {...props} data-slot="itemText" class={[!unstyled && styles().itemText, className]} />
