<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TimeField } from "./time-input-parts"

  export type TimeInputSegmentProps = ComponentProps<typeof TimeField.Segment> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTimeInputStyles } from "./time-input-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: TimeInputSegmentProps = $props()
  const styles = useTimeInputStyles()
</script>

<TimeField.Segment bind:ref  {...props}  data-slot="segment" class={[!unstyled && styles().segment, className]}>{#if children}{@render children()}{:else}{props.segment.text}{/if}</TimeField.Segment>
