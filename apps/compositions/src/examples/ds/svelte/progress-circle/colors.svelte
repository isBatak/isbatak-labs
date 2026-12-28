<script lang="ts">
  import { ProgressCircle } from "@isbatak/svelte-ui/progress-circle"
  import { css } from "styled-system/css"
  import { HStack } from "@isbatak/svelte-ui/stack"
</script>

<HStack gap="6">
  <ProgressCircle.Root class={css({ colorPalette: "gray" })} value={65}>
    <ProgressCircle.Circle>
      <ProgressCircle.Track />
      <ProgressCircle.Range />
    </ProgressCircle.Circle>
  </ProgressCircle.Root>
  <ProgressCircle.Root class={css({ colorPalette: "red" })} value={65}>
    <ProgressCircle.Circle>
      <ProgressCircle.Track />
      <ProgressCircle.Range />
    </ProgressCircle.Circle>
  </ProgressCircle.Root>
  <ProgressCircle.Root class={css({ colorPalette: "green" })} value={65}>
    <ProgressCircle.Circle>
      <ProgressCircle.Track />
      <ProgressCircle.Range />
    </ProgressCircle.Circle>
  </ProgressCircle.Root>
  <ProgressCircle.Root class={css({ colorPalette: "blue" })} value={65}>
    <ProgressCircle.Circle>
      <ProgressCircle.Track />
      <ProgressCircle.Range />
    </ProgressCircle.Circle>
  </ProgressCircle.Root>
  <ProgressCircle.Root class={css({ colorPalette: "purple" })} value={65}>
    <ProgressCircle.Circle>
      <ProgressCircle.Track />
      <ProgressCircle.Range />
    </ProgressCircle.Circle>
  </ProgressCircle.Root>
</HStack>
