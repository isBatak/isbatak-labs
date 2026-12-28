<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Switch } from "./switch-parts"

  export type SwitchThumbProps = ComponentProps<typeof Switch.Thumb> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSwitchStyles } from "./switch-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SwitchThumbProps = $props()
  const styles = useSwitchStyles()
</script>

<Switch.Thumb bind:ref {...props} data-slot="thumb" class={[!unstyled && styles().thumb, className]} />
