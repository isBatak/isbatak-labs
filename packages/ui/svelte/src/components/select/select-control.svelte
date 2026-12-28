<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectControlProps = ComponentProps<typeof Select.Control> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSelectStyles } from "./select-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SelectControlProps = $props()
  const styles = useSelectStyles()
</script>

<Select.Control bind:ref {...props} data-slot="control" class={[!unstyled && styles().control, className]} />
