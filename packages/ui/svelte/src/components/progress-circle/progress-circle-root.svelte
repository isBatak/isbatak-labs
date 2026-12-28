<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ProgressCircle } from "./progress-circle-parts"
  import { progressCircle, type ProgressCircleVariantProps } from "@isbatak/panda-ds/recipes"

  export type ProgressCircleRootProps = ComponentProps<typeof ProgressCircle.Root> & ProgressCircleVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { hasProgressCircleProps, provideProgressCircleStyles, useProgressCircleProps } from "./progress-circle-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ProgressCircleRootProps = $props()
  const contextProps = hasProgressCircleProps() ? useProgressCircleProps() : undefined
  const [variantProps, localProps] = $derived(progressCircle.splitVariantProps({ ...contextProps?.(), ...props }))
  const styles = $derived(progressCircle(variantProps))
  provideProgressCircleStyles(() => styles)
</script>

<ProgressCircle.Root bind:ref {...localProps} {...attachments(props)} data-slot="root" class={[!unstyled && styles.root, className]} />
