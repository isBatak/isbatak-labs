<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tour } from "./tour-parts"

  export type TourArrowProps = ComponentProps<typeof Tour.Arrow> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTourStyles } from "./tour-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TourArrowProps = $props()
  const styles = useTourStyles()
  const scope = Tour.useContext()!
</script>

{#if scope.api.step?.arrow}
  <Tour.Arrow bind:ref {...props} data-slot="arrow" class={[!unstyled && styles().arrow, className]} />
{/if}
