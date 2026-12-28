<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tour } from "./tour-parts"

  export type TourContentProps = ComponentProps<typeof Tour.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTourStyles } from "./tour-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TourContentProps = $props()
  const styles = useTourStyles()
</script>

<Tour.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
