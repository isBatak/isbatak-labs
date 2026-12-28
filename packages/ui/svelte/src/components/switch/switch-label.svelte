<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Switch } from "./switch-parts"

  export type SwitchLabelProps = ComponentProps<typeof Switch.Label> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSwitchStyles } from "./switch-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SwitchLabelProps = $props()
  const styles = useSwitchStyles()
</script>

<Switch.Label bind:ref {...props} data-slot="label" class={[!unstyled && styles().label, className]} />
