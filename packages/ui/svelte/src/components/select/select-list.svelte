<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectListProps = ComponentProps<typeof Select.List> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useSelectStyles } from "./select-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SelectListProps = $props()
  const styles = useSelectStyles()
</script>

<Select.List bind:ref {...props} data-slot="list" class={[!unstyled && styles().list, className]} />
