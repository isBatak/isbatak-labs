<script module lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements"

  export type TimeInputColumnsProps = SvelteHTMLElements["div"] & {
    ref?: HTMLDivElement | null | undefined
    /** The gap between two minutes, such as `15` for quarter hours. */
    minuteStep?: number | undefined
    /** The gap between two seconds. */
    secondStep?: number | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import TimeInputColumn from "./time-input-column.svelte"
  import { moveColumnFocus, type TimeUnit } from "./time-input-machine"
  import { TimeField, TimePopover } from "./time-input-parts"
  import { useTimeInputStyles } from "./time-input-styles"

  let {
    ref = $bindable(null),
    minuteStep,
    secondStep,
    unstyled,
    class: className,
    children,
    onkeydown,
    ...props
  }: TimeInputColumnsProps = $props()
  const styles = useTimeInputStyles()
  const field = TimeField.useContext()!
  const dropdown = TimePopover.useContext()!
  const stepOf = (unit: TimeUnit) => (unit === "minute" ? minuteStep : unit === "second" ? secondStep : undefined)
</script>

<div
  bind:this={ref}
  role="presentation"
  {...props}
  onkeydown={(event) => {
    onkeydown?.(event)
    if (event.defaultPrevented) return
    if (event.key === "Enter") {
      event.preventDefault()
      dropdown.api.setOpen(false)
    } else moveColumnFocus(event, event.currentTarget)
  }}
  data-slot="columns"
  class={[!unstyled && styles().columns, className]}
>
  {#if children}{@render children()}{:else}
    {#each field.api.units as unit (unit)}
      <TimeInputColumn {unit} step={stepOf(unit)} />
    {/each}
  {/if}
</div>
