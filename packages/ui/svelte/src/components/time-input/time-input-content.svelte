<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TimePopover } from "./time-input-parts"

  export type TimeInputContentProps = ComponentProps<typeof TimePopover.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import TimeInputColumns from "./time-input-columns.svelte"
  import { TimeField } from "./time-input-parts"
  import { useTimeInputStyles } from "./time-input-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: TimeInputContentProps = $props()
  const styles = useTimeInputStyles()
  const field = TimeField.useContext()!
</script>

<TimePopover.Content bind:ref aria-labelledby={field.api.getSegmentGroupProps()["aria-labelledby"]} {...props}  data-slot="content" class={[!unstyled && styles().content, className]}>{#if children}{@render children()}{:else}<TimeInputColumns />{/if}</TimePopover.Content>
