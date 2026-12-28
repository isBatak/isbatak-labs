<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Tabs } from "./tabs-parts"

  export type TabsTriggerProps = ComponentProps<typeof Tabs.Trigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTabsStyles } from "./tabs-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: TabsTriggerProps = $props()
  const styles = useTabsStyles()
</script>

<Tabs.Trigger bind:ref {...props} data-slot="trigger" class={[!unstyled && styles().trigger, className]} />
