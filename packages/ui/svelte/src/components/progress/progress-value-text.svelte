<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Progress } from "./progress-parts"

  export type ProgressValueTextProps = ComponentProps<typeof Progress.ValueText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useProgressStyles } from "./progress-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: ProgressValueTextProps = $props()
  const styles = useProgressStyles()
  const progress = Progress.useContext()
</script>

<Progress.ValueText bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>
  {#if children}{@render children()}{:else}{progress?.api.percentAsString}{/if}
</Progress.ValueText>
