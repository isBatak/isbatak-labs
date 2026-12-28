<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toast } from "./toast-parts"

  export type ToastBodyProps = ComponentProps<typeof Toast.Content> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useToastStyles } from "./toast-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ToastBodyProps = $props()
  const styles = useToastStyles()
</script>

<Toast.Content bind:ref {...props} data-slot="body" class={[!unstyled && styles().body, className]} />
