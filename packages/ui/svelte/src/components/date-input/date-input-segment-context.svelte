<script module lang="ts">
  import type { DateSegment } from "@zag-js/date-input"
  import type { Snippet } from "svelte"

  export interface DateInputSegmentContextProps {
    /** Rendered for every segment of the group around it. */
    children?: Snippet<[DateSegment]> | undefined
  }
</script>

<script lang="ts">
  import { DateInput } from "./date-input-parts"

  let { children }: DateInputSegmentContextProps = $props()
  const dateInput = DateInput.useContext()!
  const group = DateInput.useSegmentGroupContext()
</script>

{#each dateInput.api.getSegments({ index: group.current.index }) as segment, index (index)}
  {@render children?.(segment)}
{/each}
