<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Popover } from "../popover/popover-parts"

  export type ActionBarContentProps = ComponentProps<typeof Popover.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useActionBarStyles } from "./action-bar-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ActionBarContentProps = $props()
  const styles = useActionBarStyles()
</script>

<Popover.Content bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
