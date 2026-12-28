<script module lang="ts">
  import type { SliderThumbProps } from "./slider-thumb.svelte"

  export type SliderThumbsProps = Omit<SliderThumbProps, "index">
</script>

<script lang="ts">
  import { Slider } from "./slider-parts"

  import SliderThumb from "./slider-thumb.svelte"

  let props: SliderThumbsProps = $props()
  const slider = Slider.useContext()!
</script>

{#each slider.api.value as _, index (index)}
  <SliderThumb {index} {...props}>
    <Slider.HiddenInput />
  </SliderThumb>
{/each}
