<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tabs } from "./tabs-parts"

  export type TabsIndicatorProps = ComponentProps<typeof Tabs.Indicator> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTabsStyles } from "./tabs-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TabsIndicatorProps = $props()
  const styles = useTabsStyles()
</script>

<Tabs.Indicator bind:ref {...props} data-slot="indicator" class={[!unstyled && styles().indicator, className]} />
