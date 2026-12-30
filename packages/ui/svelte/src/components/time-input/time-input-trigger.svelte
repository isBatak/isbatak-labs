<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { TimePopover } from "./time-input-parts"

  export type TimeInputTriggerProps = ComponentProps<typeof TimePopover.Trigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { TimeField } from "./time-input-parts"
  import { useTimeInputStyles } from "./time-input-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: TimeInputTriggerProps = $props()
  const styles = useTimeInputStyles()
  const field = TimeField.useContext()!
  const isLocked = $derived(field.api.getRootState().disabled || field.api.getRootState().readOnly)
</script>

<TimePopover.Trigger bind:ref data-time-input-trigger="" aria-label="Choose time" disabled={isLocked || undefined} {...props}  data-slot="trigger" class={[!unstyled && styles().trigger, className]}>{#if children}{@render children()}{:else}<Icon name="clock" />{/if}</TimePopover.Trigger>
