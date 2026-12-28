<script module lang="ts">
  import type { ComponentProps, Snippet } from "svelte"
  import { PasswordInput } from "./password-input-parts"

  export type PasswordInputIndicatorProps = ComponentProps<typeof PasswordInput.Indicator> & {
    /** Shown while the password is hidden. */
    fallback?: Snippet | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { usePasswordInputStyles } from "./password-input-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    fallback,
    ...props
  }: PasswordInputIndicatorProps = $props()
  const passwordInput = PasswordInput.useContext()!
  const styles = usePasswordInputStyles()
</script>

<PasswordInput.Indicator bind:ref {...props} data-slot="indicator" class={[!unstyled && styles().indicator, className]}>
  {#if passwordInput.api.visible}{@render children?.()}{:else}{@render fallback?.()}{/if}
</PasswordInput.Indicator>
