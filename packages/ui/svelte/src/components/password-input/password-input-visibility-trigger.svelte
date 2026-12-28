<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { PasswordInput } from "./password-input-parts"

  export type PasswordInputVisibilityTriggerProps = ComponentProps<typeof PasswordInput.VisibilityTrigger> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { usePasswordInputStyles } from "./password-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PasswordInputVisibilityTriggerProps = $props()
  const styles = usePasswordInputStyles()
</script>

<PasswordInput.VisibilityTrigger
  bind:ref
  {...props}
  data-slot="visibilityTrigger"
  class={[!unstyled && styles().visibilityTrigger, className]}
/>
