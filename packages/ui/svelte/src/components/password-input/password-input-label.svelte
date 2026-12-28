<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { PasswordInput } from "./password-input-parts"

  export type PasswordInputLabelProps = ComponentProps<typeof PasswordInput.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { usePasswordInputStyles } from "./password-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PasswordInputLabelProps = $props()
  const styles = usePasswordInputStyles()
</script>

<PasswordInput.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
