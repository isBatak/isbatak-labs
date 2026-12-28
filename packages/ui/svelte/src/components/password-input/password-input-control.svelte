<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { PasswordInput } from "./password-input-parts"

  export type PasswordInputControlProps = ComponentProps<typeof PasswordInput.Control> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { usePasswordInputStyles } from "./password-input-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PasswordInputControlProps = $props()
  const styles = usePasswordInputStyles()
</script>

<PasswordInput.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
