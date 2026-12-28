<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "./radio-group-parts.svelte"

  export type RadioGroupItemProps = ComponentProps<typeof RadioGroup.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useRadioGroupStyles } from "./radio-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RadioGroupItemProps = $props()
  const styles = useRadioGroupStyles()
</script>

<RadioGroup.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
