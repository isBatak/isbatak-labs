<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Steps } from "./steps-parts"
  import { steps, type StepsVariantProps } from "@isbatak/panda-ds/recipes"

  export type StepsRootProps = ComponentProps<typeof Steps.Root> &
    StepsVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideStepsStyles } from "./steps-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), value = $bindable(), unstyled, class: className, ...props }: StepsRootProps = $props()
  const [variantProps, localProps] = $derived(steps.splitVariantProps(props))
  const styles = $derived(steps(variantProps))
  provideStepsStyles(() => styles)
</script>

<Steps.Root
  bind:ref
  bind:value
  {...localProps}
  {...attachments(props)}
  orientation={typeof variantProps.orientation === "string" ? variantProps.orientation : undefined}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
