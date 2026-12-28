<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Toast } from "./toast-parts"

  export type ToastRootProps = Omit<ComponentProps<typeof Toast.RootProvider>, "value"> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { toast } from "@isbatak/panda-ds/recipes"
  import { useToastContext } from "./toast-parts"
  import { provideToastStyles } from "./toast-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: ToastRootProps = $props()
  const scope = useToastContext()
  if (!scope) throw new Error("Toast.Root must be inside a Toaster")
  const styles = toast()
  provideToastStyles(() => styles)
</script>

<Toast.RootProvider
  bind:ref
  {...props}
  value={scope}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
>
  <Toast.GhostBefore />
  {@render children?.()}
  <Toast.GhostAfter />
</Toast.RootProvider>
