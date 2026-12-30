<script module lang="ts">
  import { timeInput, type TimeInputVariantProps } from "@isbatak/panda-ds/recipes"
  import type * as popover from "@zag-js/popover"
  import type { ComponentProps } from "svelte"
  import { TimeField, TimePopover } from "./time-input-parts"

  export interface TimeInputDropdownProps {
    /** Whether the dropdown is open. */
    open?: boolean | undefined
    /** Whether the dropdown is open at first. */
    defaultOpen?: boolean | undefined
    /** Called when the dropdown opens or closes. */
    onOpenChange?: ((details: popover.OpenChangeDetails) => void) | undefined
    /** Where the dropdown opens. */
    positioning?: popover.PositioningOptions | undefined
  }

  export type TimeInputRootProps = ComponentProps<typeof TimeField.Root> &
    TimeInputDropdownProps &
    TimeInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideTimeInputStyles } from "./time-input-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    open = $bindable(),
    defaultOpen,
    onOpenChange,
    positioning,
    unstyled,
    class: className,
    ...props
  }: TimeInputRootProps = $props()
  const [variantProps, localProps] = $derived(timeInput.splitVariantProps(props))
  const styles = $derived(timeInput(variantProps))
  provideTimeInputStyles(() => styles)
</script>

<TimePopover.Root
  lazyMount
  unmountOnExit
  bind:open
  {defaultOpen}
  {onOpenChange}
  positioning={{ placement: "bottom-start", ...positioning }}
>
  <TimeField.Root
    bind:ref
    bind:value
    {...localProps}
    {...attachments(props)}
    data-slot="root"
    class={[!unstyled && styles.root, className]}
  />
</TimePopover.Root>
