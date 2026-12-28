<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Avatar } from "./avatar-parts"
  import { avatar, type AvatarVariantProps } from "@isbatak/panda-ds/recipes"

  export type AvatarRootProviderProps = ComponentProps<typeof Avatar.RootProvider> & AvatarVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { hasAvatarProps, provideAvatarStyles, useAvatarProps } from "./avatar-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: AvatarRootProviderProps = $props()
  const contextProps = hasAvatarProps() ? useAvatarProps() : undefined
  const [variantProps, localProps] = $derived(avatar.splitVariantProps({ ...contextProps?.(), ...props }))
  const styles = $derived(avatar(variantProps))
  provideAvatarStyles(() => styles)
</script>

<Avatar.RootProvider bind:ref {...localProps} {...attachments(props)} data-slot="root" class={[!unstyled && styles.root, className]} />
