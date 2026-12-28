<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ProgressCircle } from "./progress-circle-parts"

  export type ProgressCircleValueTextProps = ComponentProps<typeof ProgressCircle.ValueText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useProgressCircleStyles } from "./progress-circle-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: ProgressCircleValueTextProps = $props()
  const styles = useProgressCircleStyles()
  const progress = ProgressCircle.useContext()
</script>

<ProgressCircle.ValueText bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>
  {#if children}{@render children()}{:else}{progress?.api.percentAsString}{/if}
</ProgressCircle.ValueText>
