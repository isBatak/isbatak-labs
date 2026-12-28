<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"

  export type TourControlProps = HTMLArkProps<"div"> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { useTourStyles } from "./tour-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TourControlProps = $props()
  const styles = useTourStyles()
</script>

<Ark as="div" bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
