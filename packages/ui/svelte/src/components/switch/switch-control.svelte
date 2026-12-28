<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Switch } from "./switch-parts"

  export type SwitchControlProps = ComponentProps<typeof Switch.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSwitchStyles } from "./switch-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SwitchControlProps = $props()
  const styles = useSwitchStyles()
</script>

<Switch.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
