<script module lang="ts">
  import type { HTMLAttributes } from "svelte/elements"

  export type TabsSeparatorProps = HTMLAttributes<HTMLSpanElement> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useTabsStyles } from "./tabs-styles"

  let { unstyled, class: className, ...props }: TabsSeparatorProps = $props()
  const styles = useTabsStyles()
</script>

<span aria-hidden="true" {...props} data-slot="separator" class={[!unstyled && styles().separator, className]}></span>
