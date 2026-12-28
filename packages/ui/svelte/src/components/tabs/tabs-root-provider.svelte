<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tabs } from "./tabs-parts"
  import { tabs, type TabsVariantProps } from "@isbatak/panda-ds/recipes"

  export type TabsRootProviderProps = ComponentProps<typeof Tabs.RootProvider> & TabsVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideTabsStyles } from "./tabs-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TabsRootProviderProps = $props()
  const [variantProps, localProps] = $derived(tabs.splitVariantProps(props))
  const styles = $derived(tabs(variantProps))
  provideTabsStyles(() => styles)
</script>

<Tabs.RootProvider bind:ref {...localProps} {...attachments(props)} data-slot="root" class={[!unstyled && styles.root, className]} />
