<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { ToggleGroup } from "./toggle-group-parts"
  import { toggleGroup, type ToggleGroupVariantProps } from "@isbatak/panda-ds/recipes"

  export type ToggleGroupRootProviderProps = ComponentProps<typeof ToggleGroup.RootProvider> &
    ToggleGroupVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideToggleGroupStyles } from "./toggle-group-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: ToggleGroupRootProviderProps = $props()
  const [variantProps, localProps] = $derived(toggleGroup.splitVariantProps(props))
  const styles = $derived(toggleGroup(variantProps))
  provideToggleGroupStyles(() => styles)
</script>

<ToggleGroup.RootProvider bind:ref {...localProps} {...attachments(props)} data-slot="root" class={[!unstyled && styles.root, className]} />
