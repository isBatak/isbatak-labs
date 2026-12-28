<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tour } from "./tour-parts"

  export type TourPositionerProps = ComponentProps<typeof Tour.Positioner> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTourStyles } from "./tour-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TourPositionerProps = $props()
  const styles = useTourStyles()
</script>

<Tour.Positioner bind:ref {...props} data-slot="positioner" class={[!unstyled && styles().positioner, className]} />
