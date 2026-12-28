<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Steps } from "./steps-parts"

  export type StepsListProps = ComponentProps<typeof Steps.List> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useStepsStyles } from "./steps-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: StepsListProps = $props()
  const styles = useStepsStyles()
</script>

<Steps.List bind:ref {...props} data-slot="list" class={[!unstyled && styles().list, className]} />
