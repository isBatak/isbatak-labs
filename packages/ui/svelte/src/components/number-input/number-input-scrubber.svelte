<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { NumberInput } from "./number-input-parts"

  export type NumberInputScrubberProps = ComponentProps<typeof NumberInput.Scrubber> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useNumberInputStyles } from "./number-input-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: NumberInputScrubberProps = $props()
  const styles = useNumberInputStyles()
</script>

<NumberInput.Scrubber bind:ref {...props} data-slot="scrubber" class={[!unstyled && styles().scrubber, className]}>
  {@render children?.()}
  <NumberInput.ScrubberCursor>
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" stroke="white" aria-hidden="true">
      <path d="M0.5 8 4 4.5v2.5h8V4.5L15.5 8 12 11.5V9H4v2.5Z" />
    </svg>
  </NumberInput.ScrubberCursor>
</NumberInput.Scrubber>
