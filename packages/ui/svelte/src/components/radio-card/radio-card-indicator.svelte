<script module lang="ts">
  import RadioIndicator, { type RadioIndicatorProps } from "../radio-group/radio-indicator.svelte"

  export type RadioCardIndicatorProps = RadioIndicatorProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useRadioCardStyles } from "./radio-card-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RadioCardIndicatorProps = $props()
  const styles = useRadioCardStyles()
</script>

<RadioIndicator bind:ref {...props} data-slot="indicator" class={[!unstyled && styles().indicator, className]} />
