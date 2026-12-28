<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Steps } from "./steps-parts"
  import { steps, type StepsVariantProps } from "@isbatak/panda-ds/recipes"

  export type StepsRootProviderProps = ComponentProps<typeof Steps.RootProvider> &
    StepsVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideStepsStyles } from "./steps-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: StepsRootProviderProps = $props()
  const [variantProps, localProps] = $derived(steps.splitVariantProps(props))
  const styles = $derived(steps(variantProps))
  provideStepsStyles(() => styles)
</script>

<Steps.RootProvider
  bind:ref
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
