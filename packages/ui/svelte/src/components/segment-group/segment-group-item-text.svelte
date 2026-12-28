<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "../radio-group/radio-group-parts.svelte"

  export type SegmentGroupItemTextProps = ComponentProps<typeof RadioGroup.ItemText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useSegmentGroupStyles } from "./segment-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SegmentGroupItemTextProps = $props()
  const styles = useSegmentGroupStyles()
</script>

<RadioGroup.ItemText bind:ref {...props} data-slot="itemText" class={[!unstyled && styles().itemText, className]} />
