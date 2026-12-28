<script module lang="ts">
  import RadioIndicator, { type RadioIndicatorProps } from "./radio-indicator.svelte"

  export type RadioGroupIndicatorProps = RadioIndicatorProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useRadioGroupStyles } from "./radio-group-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: RadioGroupIndicatorProps = $props()
  const styles = useRadioGroupStyles()
</script>

<RadioIndicator bind:ref {...props} data-slot="indicator" class={[!unstyled && styles().indicator, className]} />
