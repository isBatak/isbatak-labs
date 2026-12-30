<script module lang="ts">
  import { numberFlow, type NumberFlowVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { NumberFlow } from "./number-flow-parts"

  export type NumberFlowRootProps = ComponentProps<typeof NumberFlow.Root> &
    NumberFlowVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import NumberFlowSegments from "./number-flow-segments.svelte"
  import { provideNumberFlowStyles } from "./number-flow-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    ...props
  }: NumberFlowRootProps = $props()
  const [variantProps, localProps] = $derived(numberFlow.splitVariantProps(props))
  const styles = $derived(numberFlow(variantProps))
  provideNumberFlowStyles(() => styles)
</script>

<NumberFlow.Root
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
>
  {#if children}{@render children()}{:else}<NumberFlowSegments />{/if}
</NumberFlow.Root>
