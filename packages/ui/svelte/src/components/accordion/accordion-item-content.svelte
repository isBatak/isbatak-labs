<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Accordion } from "./accordion-parts"

  export type AccordionItemContentProps = ComponentProps<typeof Accordion.ItemContent> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useAccordionStyles } from "./accordion-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AccordionItemContentProps = $props()
  const styles = useAccordionStyles()
</script>

<Accordion.ItemContent
  bind:ref
  {...props}
  data-slot="itemContent"
  class={[!unstyled && styles().itemContent, className]}
/>
