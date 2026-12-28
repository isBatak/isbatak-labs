<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tabs } from "./tabs-parts"

  export type TabsContentProps = ComponentProps<typeof Tabs.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTabsStyles } from "./tabs-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TabsContentProps = $props()
  const styles = useTabsStyles()
</script>

<Tabs.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
