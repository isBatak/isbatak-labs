<script module lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements"

  export type TimeInputClearTriggerProps = SvelteHTMLElements["button"] & {
    ref?: HTMLButtonElement | null | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Icon } from "../icon"
  import { TimeField } from "./time-input-parts"
  import { useTimeInputStyles } from "./time-input-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    onclick,
    ...props
  }: TimeInputClearTriggerProps = $props()
  const styles = useTimeInputStyles()
  const field = TimeField.useContext()!
  const isLocked = $derived(field.api.getRootState().disabled || field.api.getRootState().readOnly)
</script>

<button
  bind:this={ref}
  type="button"
  data-time-input-clear-trigger=""
  aria-label="Clear time"
  hidden={!field.api.value}
  disabled={isLocked}
  {...props}
  onclick={(event) => {
    onclick?.(event)
    if (event.defaultPrevented) return
    field.api.clearValue()
    field.api.focus()
  }}
  data-slot="clearTrigger"
  class={[!unstyled && styles().clearTrigger, className]}
>
  {#if children}{@render children()}{:else}<Icon name="close" />{/if}
</button>
