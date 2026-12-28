<script module lang="ts">
  import type { SVGAttributes } from "svelte/elements"

  export type CheckboxIndicatorProps = SVGAttributes<SVGSVGElement> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Checkbox } from "./checkbox-parts"
  import { useCheckboxStyles } from "./checkbox-styles"

  let { unstyled, class: className, ...props }: CheckboxIndicatorProps = $props()
  const checkbox = Checkbox.useContext()!
  const styles = useCheckboxStyles()
</script>

<svg
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="3px"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  {...props}
  data-slot="indicator"
  class={[!unstyled && styles().indicator, className]}
>
  {#if checkbox.api.indeterminate}
    <path d="M5 12h14" />
  {:else if checkbox.api.checked}
    <polyline points="20 6 9 17 4 12" />
  {/if}
</svg>
