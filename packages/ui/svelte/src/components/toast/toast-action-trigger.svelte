<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toast } from "./toast-parts"

  export type ToastActionTriggerProps = ComponentProps<typeof Toast.ActionTrigger> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useToastStyles } from "./toast-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ToastActionTriggerProps = $props()
  const styles = useToastStyles()
</script>

<Toast.ActionTrigger
  bind:ref
  {...props}
  data-slot="actionTrigger"
  class={[!unstyled && styles().actionTrigger, className]}
/>
