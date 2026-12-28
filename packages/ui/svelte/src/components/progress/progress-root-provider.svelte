<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Progress } from "./progress-parts"
  import { progress, type ProgressVariantProps } from "@isbatak/panda-ds/recipes"

  export type ProgressRootProviderProps = ComponentProps<typeof Progress.RootProvider> & ProgressVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { hasProgressProps, provideProgressStyles, useProgressProps } from "./progress-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ProgressRootProviderProps = $props()
  const contextProps = hasProgressProps() ? useProgressProps() : undefined
  const [variantProps, localProps] = $derived(progress.splitVariantProps({ ...contextProps?.(), ...props }))
  const styles = $derived(progress(variantProps))
  provideProgressStyles(() => styles)
</script>

<Progress.RootProvider bind:ref {...localProps} {...attachments(props)} data-slot="root" class={[!unstyled && styles.root, className]} />
