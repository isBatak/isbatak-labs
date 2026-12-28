<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tour } from "./tour-parts"

  export type TourTitleProps = ComponentProps<typeof Tour.Title> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTourStyles } from "./tour-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: TourTitleProps = $props()
  const styles = useTourStyles()
  const scope = Tour.useContext()!
</script>

<Tour.Title bind:ref {...props} data-slot="title" class={[!unstyled && styles().title, className]}>
  {#if children}{@render children()}{:else}{scope.api.step?.title}{/if}
</Tour.Title>
