<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { PasswordInput } from "./password-input-parts"

  export type PasswordInputInputProps = ComponentProps<typeof PasswordInput.Input> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePasswordInputStyles } from "./password-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PasswordInputInputProps = $props()
  const styles = usePasswordInputStyles()
</script>

<PasswordInput.Input bind:ref {...props} data-slot="input" class={[!unstyled && styles().input, className]} />
