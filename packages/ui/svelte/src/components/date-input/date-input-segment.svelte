<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { DateInput } from "./date-input-parts"

  export type DateInputSegmentProps = ComponentProps<typeof DateInput.Segment> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useDateInputStyles } from "./date-input-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: DateInputSegmentProps = $props()
  const styles = useDateInputStyles()
</script>

<DateInput.Segment bind:ref {...props} data-slot="segment" class={[!unstyled && styles().segment, className]}>
  {#if children}{@render children()}{:else}{props.segment.text}{/if}
</DateInput.Segment>
