<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Accordion } from "./accordion-parts"

  export type AccordionItemProps = ComponentProps<typeof Accordion.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useAccordionStyles } from "./accordion-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AccordionItemProps = $props()
  const styles = useAccordionStyles()
</script>

<Accordion.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
