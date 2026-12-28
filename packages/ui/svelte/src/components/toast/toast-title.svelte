<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toast } from "./toast-parts"

  export type ToastTitleProps = ComponentProps<typeof Toast.Title> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useToastStyles } from "./toast-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ToastTitleProps = $props()
  const styles = useToastStyles()
</script>

<Toast.Title bind:ref {...props} data-slot="title" class={[!unstyled && styles().title, className]} />
