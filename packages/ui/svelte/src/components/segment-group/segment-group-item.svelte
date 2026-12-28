<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "../radio-group/radio-group-parts.svelte"

  export type SegmentGroupItemProps = ComponentProps<typeof RadioGroup.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSegmentGroupStyles } from "./segment-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SegmentGroupItemProps = $props()
  const styles = useSegmentGroupStyles()
</script>

<RadioGroup.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
