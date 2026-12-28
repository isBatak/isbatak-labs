<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "../radio-group/radio-group-parts.svelte"

  export type RadioCardItemProps = ComponentProps<typeof RadioGroup.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useRadioCardStyles } from "./radio-card-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RadioCardItemProps = $props()
  const styles = useRadioCardStyles()
</script>

<RadioGroup.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
