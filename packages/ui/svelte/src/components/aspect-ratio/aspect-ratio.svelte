<script module lang="ts">
  import type { AspectRatioProperties } from "@isbatak/panda-ds/patterns"
  import type { SvelteHTMLElements } from "svelte/elements"

  import type { BoxProps } from "../box"

  export type AspectRatioProps<T extends keyof SvelteHTMLElements = "div"> = Omit<BoxProps<T>, keyof AspectRatioProperties> & AspectRatioProperties
</script>

<script lang="ts" generics="T extends keyof SvelteHTMLElements = 'div'">
  import { splitProps } from "@isbatak/panda-ds/helpers"
  import { aspectRatio } from "@isbatak/panda-ds/patterns"

  import { Box } from "../box"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(), ...props }: AspectRatioProps<T> = $props()
  const [patternProps, rest] = $derived(splitProps(props, aspectRatio.propKeys))
</script>

<Box bind:ref {...aspectRatio.raw(patternProps)} {...rest} {...attachments(props)} />
