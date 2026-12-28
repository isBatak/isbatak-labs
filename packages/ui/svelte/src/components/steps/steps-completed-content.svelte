<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Steps } from "./steps-parts"

  export type StepsCompletedContentProps = ComponentProps<typeof Steps.CompletedContent> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useStepsStyles } from "./steps-styles"

  let { ref = $bindable(null), unstyled, class: className, ...props }: StepsCompletedContentProps = $props()
  const styles = useStepsStyles()
</script>

<Steps.CompletedContent bind:ref {...props} data-slot="content" class={[!unstyled && styles().content, className]} />
