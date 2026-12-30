<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ScrollPicker } from "./scroll-picker-parts"

  export type ScrollPickerViewportProps = ComponentProps<typeof ScrollPicker.Viewport> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import ScrollPickerItem from "./scroll-picker-item.svelte"
  import { useScrollPickerStyles } from "./scroll-picker-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: ScrollPickerViewportProps = $props()
  const styles = useScrollPickerStyles()
  const scope = ScrollPicker.useContext()!
</script>

<ScrollPicker.Viewport bind:ref {...props} data-slot="viewport" class={[!unstyled && styles().viewport, className]}>{#if children}{@render children()}{:else}
    {#each scope.api.collection.items as item (scope.api.collection.getItemValue(item))}
      <ScrollPickerItem {item}>{scope.api.collection.stringifyItem(item)}</ScrollPickerItem>
    {/each}
  {/if}</ScrollPicker.Viewport>
