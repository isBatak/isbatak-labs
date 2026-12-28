<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { PasswordInput } from "./password-input-parts"
  import { passwordInput, type PasswordInputVariantProps } from "@isbatak/panda-ds/recipes"

  export type PasswordInputRootProviderProps = ComponentProps<typeof PasswordInput.RootProvider> &
    PasswordInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { providePasswordInputStyles } from "./password-input-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: PasswordInputRootProviderProps = $props()
  const [variantProps, localProps] = $derived(passwordInput.splitVariantProps(props))
  const styles = $derived(passwordInput(variantProps))
  providePasswordInputStyles(() => styles)
</script>

<PasswordInput.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
