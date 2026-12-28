<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toast } from "./toast-parts"

  export type ToastDescriptionProps = ComponentProps<typeof Toast.Description> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useToastStyles } from "./toast-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ToastDescriptionProps = $props()
  const styles = useToastStyles()
</script>

<Toast.Description bind:ref {...props} data-slot="description" class={[!unstyled && styles().description, className]} />
