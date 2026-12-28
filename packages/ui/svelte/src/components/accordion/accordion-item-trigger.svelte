<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Accordion } from "./accordion-parts"

  export type AccordionItemTriggerProps = ComponentProps<typeof Accordion.ItemTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAccordionStyles } from "./accordion-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AccordionItemTriggerProps = $props()
  const styles = useAccordionStyles()
</script>

<Accordion.ItemTrigger
  bind:ref
  {...props}
  data-slot="itemTrigger"
  class={[!unstyled && styles().itemTrigger, className]}
/>
