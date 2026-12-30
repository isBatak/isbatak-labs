<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Meter } from "./meter-parts"

  export type MeterValueTextProps = ComponentProps<typeof Meter.ValueText> & {
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useMeterStyles } from "./meter-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: MeterValueTextProps = $props()
  const styles = useMeterStyles()
  const scope = Meter.useContext()!
</script>

<Meter.ValueText bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>{#if children}{@render children()}{:else}{scope.api.valueAsString}{/if}</Meter.ValueText>
