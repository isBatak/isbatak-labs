<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tour } from "./tour-parts"

  export type TourBackdropProps = ComponentProps<typeof Tour.Backdrop> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTourStyles } from "./tour-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TourBackdropProps = $props()
  const styles = useTourStyles()
  const scope = Tour.useContext()!
</script>

<Tour.Backdrop
  bind:ref
  hidden={scope.api.step?.backdrop ? undefined : true}
  {...props}
  data-slot="backdrop"
  class={[!unstyled && styles().backdrop, className]}
/>
