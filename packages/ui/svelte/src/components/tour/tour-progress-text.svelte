<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tour } from "./tour-parts"

  export type TourProgressTextProps = ComponentProps<typeof Tour.ProgressText> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTourStyles } from "./tour-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: TourProgressTextProps = $props()
  const styles = useTourStyles()
  const scope = Tour.useContext()!
</script>

<Tour.ProgressText bind:ref {...props} data-slot="progressText" class={[!unstyled && styles().progressText, className]}>
  {#if children}{@render children()}{:else}{scope.api.getProgressText()}{/if}
</Tour.ProgressText>
