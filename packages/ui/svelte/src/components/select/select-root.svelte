<script module lang="ts">
  import { select, type SelectVariantProps } from "@isbatak/panda-ds/recipes"
  import type { CollectionItem } from "@zag-js/collection"
  import type * as machine from "@zag-js/select"
  import type { ComponentProps } from "svelte"
  import type { WithCollectionProps } from "../collection/collection-types"
  import { Select } from "./select-parts"

  export type SelectRootProps<T extends CollectionItem = CollectionItem> = WithCollectionProps<
    ComponentProps<typeof Select.Root>,
    machine.Props<T>
  > &
    SelectVariantProps & { unstyled?: boolean | undefined; disableAnchorTracking?: boolean | undefined }
</script>

<script lang="ts" generics="T extends CollectionItem = CollectionItem">
  import { attachments } from "../../utils/attachments"
  import { provideSelectAlignItemWithTrigger, provideSelectStyles } from "./select-styles"

  const untrackedAnchorListeners = {
    ancestorScroll: true,
    ancestorResize: true,
    elementResize: false,
    layoutShift: false,
  }

  let {
    ref = $bindable(null),
    value = $bindable(),
    open = $bindable(),
    highlightedValue = $bindable(),
    unstyled,
    class: className,
    alignItemWithTrigger = false,
    disableAnchorTracking = false,
    positioning,
    ...props
  }: SelectRootProps<T> = $props()
  const [variantProps, localProps] = $derived(select.splitVariantProps(props))
  const styles = $derived(select(variantProps))
  provideSelectStyles(() => styles)
  provideSelectAlignItemWithTrigger(() => alignItemWithTrigger)
</script>

<Select.Root
  bind:ref
  bind:value
  bind:open
  bind:highlightedValue
  {alignItemWithTrigger}
  positioning={{
    sameWidth: true,
    ...positioning,
    ...(disableAnchorTracking && { listeners: untrackedAnchorListeners }),
  }}
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
