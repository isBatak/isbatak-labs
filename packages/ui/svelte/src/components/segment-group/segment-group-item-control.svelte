<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "../radio-group/radio-group-parts.svelte"

  export type SegmentGroupItemControlProps = ComponentProps<typeof RadioGroup.ItemControl> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useSegmentGroupStyles } from "./segment-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SegmentGroupItemControlProps = $props()
  const styles = useSegmentGroupStyles()
</script>

<RadioGroup.ItemControl
  bind:ref
  {...props}
  data-slot="itemControl"
  class={[!unstyled && styles().itemControl, className]}
/>
