<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectPositionerProps = ComponentProps<typeof Select.Positioner> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSelectStyles } from "./select-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SelectPositionerProps = $props()
  const styles = useSelectStyles()
</script>

<Select.Positioner bind:ref {...props} data-slot="positioner" class={[!unstyled && styles().positioner, className]} />
