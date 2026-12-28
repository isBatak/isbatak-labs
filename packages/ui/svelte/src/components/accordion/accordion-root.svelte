<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Accordion } from "./accordion-parts"
  import { accordion, type AccordionVariantProps } from "@isbatak/panda-ds/recipes"

  export type AccordionRootProps = ComponentProps<typeof Accordion.Root> &
    AccordionVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideAccordionStyles } from "./accordion-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value = $bindable(),
    unstyled,
    class: className,
    ...props
  }: AccordionRootProps = $props()
  const [variantProps, localProps] = $derived(accordion.splitVariantProps(props))
  const styles = $derived(accordion(variantProps))
  provideAccordionStyles(() => styles)
</script>

<Accordion.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
