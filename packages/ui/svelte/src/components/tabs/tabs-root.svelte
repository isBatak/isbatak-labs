<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tabs } from "./tabs-parts"
  import { tabs, type TabsVariantProps } from "@isbatak/panda-ds/recipes"

  export type TabsRootProps = ComponentProps<typeof Tabs.Root> & TabsVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideTabsStyles } from "./tabs-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), value = $bindable(), unstyled, class: className, ...props }: TabsRootProps = $props()
  const [variantProps, localProps] = $derived(tabs.splitVariantProps(props))
  const styles = $derived(tabs(variantProps))
  provideTabsStyles(() => styles)
</script>

<Tabs.Root bind:ref bind:value {...localProps} {...attachments(props)} data-slot="root" class={[!unstyled && styles.root, className]} />
