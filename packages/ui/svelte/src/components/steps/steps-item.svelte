<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Steps } from "./steps-parts"

  export type StepsItemProps = ComponentProps<typeof Steps.Item> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useStepsStyles } from "./steps-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: StepsItemProps = $props()
  const styles = useStepsStyles()
</script>

<Steps.Item bind:ref {...props} data-slot="item" class={[!unstyled && styles().item, className]} />
