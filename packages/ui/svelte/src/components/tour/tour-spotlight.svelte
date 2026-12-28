<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tour } from "./tour-parts"

  export type TourSpotlightProps = ComponentProps<typeof Tour.Spotlight> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTourStyles } from "./tour-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TourSpotlightProps = $props()
  const styles = useTourStyles()
  const scope = Tour.useContext()!
</script>

<Tour.Spotlight
  bind:ref
  hidden={scope.api.step?.target?.() ? undefined : true}
  {...props}
  data-slot="spotlight"
  class={[!unstyled && styles().spotlight, className]}
/>
