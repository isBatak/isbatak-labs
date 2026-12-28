<script module lang="ts">
  import type { StepAction } from "@zag-js/tour"
  import type { Snippet } from "svelte"

  export interface TourActionsProps {
    /** Renders from the step's actions. */
    children?: Snippet<[StepAction[]]> | undefined
  }
</script>

<script lang="ts">
  import { Tour } from "./tour-parts"

  let { children }: TourActionsProps = $props()
  const scope = Tour.useContext()!
</script>

{@render children?.(scope.api.step?.actions ?? [])}
