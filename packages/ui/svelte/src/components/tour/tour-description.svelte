<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tour } from "./tour-parts"

  export type TourDescriptionProps = ComponentProps<typeof Tour.Description> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTourStyles } from "./tour-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: TourDescriptionProps = $props()
  const styles = useTourStyles()
  const scope = Tour.useContext()!
</script>

<Tour.Description bind:ref {...props} data-slot="description" class={[!unstyled && styles().description, className]}>
  {#if children}{@render children()}{:else}{scope.api.step?.description}{/if}
</Tour.Description>
