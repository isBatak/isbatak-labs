<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"
  import { drawer, type DrawerVariantProps } from "@isbatak/panda-ds/recipes"

  export type DrawerIndentBackgroundProps = HTMLArkProps<"div"> &
    DrawerVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { mergeProps } from "@zag-js/svelte"
  import { attachments } from "../../utils/attachments"
  import { useDrawerStackApi } from "./drawer-parts.svelte"

  let { ref = $bindable(null), unstyled, class: className, ...props }: DrawerIndentBackgroundProps = $props()
  const [variantProps, localProps] = $derived(drawer.splitVariantProps(props))
  const styles = $derived(drawer(variantProps))
  const stack = useDrawerStackApi("IndentBackground")
</script>

<Ark
  as="div"
  bind:ref
  {...mergeProps(stack.current.getIndentBackgroundProps(), localProps)}
  {...attachments(props)}
  data-slot="indentBackground"
  class={[!unstyled && styles.indentBackground, className]}
/>
