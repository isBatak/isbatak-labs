<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { RadioGroup } from "../radio-group/radio-group-parts.svelte"
  import { segmentGroup, type SegmentGroupVariantProps } from "@isbatak/panda-ds/recipes"

  export type SegmentGroupRootProps = ComponentProps<typeof RadioGroup.Root> &
    SegmentGroupVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideSegmentGroupStyles } from "./segment-group-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    value = $bindable(),
    unstyled,
    class: className,
    ...props
  }: SegmentGroupRootProps = $props()
  const [variantProps, localProps] = $derived(segmentGroup.splitVariantProps(props))
  const styles = $derived(segmentGroup(variantProps))
  provideSegmentGroupStyles(() => styles)
</script>

<RadioGroup.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
