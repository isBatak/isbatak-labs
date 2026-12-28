<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Switch } from "./switch-parts"
  import { type SwittchVariantProps, swittch } from "@isbatak/panda-ds/recipes"

  export type SwitchRootProps = ComponentProps<typeof Switch.Root> &
    SwittchVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideSwitchStyles } from "./switch-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), checked = $bindable(), unstyled, class: className, ...props }: SwitchRootProps = $props()
  const [variantProps, localProps] = $derived(swittch.splitVariantProps(props))
  const styles = $derived(swittch(variantProps))
  provideSwitchStyles(() => styles)
</script>

<Switch.Root
  bind:ref
  bind:checked
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
