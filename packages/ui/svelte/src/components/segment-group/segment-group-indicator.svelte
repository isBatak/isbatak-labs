<script module lang="ts">
  import RadioIndicator, { type RadioIndicatorProps } from "../radio-group/radio-indicator.svelte"

  export type SegmentGroupIndicatorProps = RadioIndicatorProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSegmentGroupStyles } from "./segment-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SegmentGroupIndicatorProps = $props()
  const styles = useSegmentGroupStyles()
</script>

<RadioIndicator bind:ref {...props} data-slot="indicator" class={[!unstyled && styles().indicator, className]} />
