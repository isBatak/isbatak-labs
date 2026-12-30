<script module lang="ts">
  import { meter, type MeterVariantProps } from "@isbatak/panda-ds/recipes"
  import type { ComponentProps } from "svelte"
  import { Meter } from "./meter-parts"

  export type MeterRootProviderProps = ComponentProps<typeof Meter.RootProvider> &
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
  }: MeterRootProviderProps = $props()
  const [variantProps, localProps] = $derived(meter.splitVariantProps(props))
  const styles = $derived(meter(variantProps))
  provideMeterStyles(() => styles)
</script>

<Meter.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
