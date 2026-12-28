<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tour } from "./tour-parts"

  export type TourActionTriggerProps = ComponentProps<typeof Tour.ActionTrigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTourStyles } from "./tour-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: TourActionTriggerProps = $props()
  const styles = useTourStyles()
</script>

<Tour.ActionTrigger
  bind:ref
  {...props}
  data-slot="actionTrigger"
  class={[!unstyled && styles().actionTrigger, className]}
>
  {#if children}{@render children()}{:else}{props.action.label}{/if}
</Tour.ActionTrigger>
