<script module lang="ts">
  import type { DateSegment } from "@zag-js/date-input"
  import type { Snippet } from "svelte"

  export interface TimeInputSegmentContextProps {
    /** Rendered for every segment of the time. */
    children?: Snippet<[DateSegment]> | undefined
  }
</script>

<script lang="ts">
  import { TimeField } from "./time-input-parts"

  let { children }: TimeInputSegmentContextProps = $props()
  const field = TimeField.useContext()!
</script>

{#each field.api.getSegments() as segment, index (index)}
  {@render children?.(segment)}
{/each}
