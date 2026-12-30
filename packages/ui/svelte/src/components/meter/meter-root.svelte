<script module lang="ts">
  import { meter, type MeterVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Meter } from "./meter-parts"

  export type MeterRootProps = ComponentProps<typeof Meter.Root> &
    MeterVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { provideMeterStyles } from "./meter-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    ...props
  }: MeterRootProps = $props()
  const [variantProps, localProps] = $derived(meter.splitVariantProps(props))
  const styles = $derived(meter(variantProps))
  provideMeterStyles(() => styles)
</script>

<Meter.Root
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
