<script module lang="ts">
  import type { ComponentProps, Snippet } from "svelte"
  import { Clipboard } from "./clipboard-parts"

  export type ClipboardIndicatorProps = Omit<ComponentProps<typeof Clipboard.Indicator>, "copied"> & {
    /** Shows for a moment once the value is copied. */
    copied?: Snippet | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useClipboardStyles } from "./clipboard-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    copied,
    ...props
  }: ClipboardIndicatorProps = $props()
  const styles = useClipboardStyles()
  const clipboard = Clipboard.useContext()!
</script>

<Clipboard.Indicator
  bind:ref
  {...props}
  copied={clipboard.api.copied}
  data-slot="indicator"
  class={[!unstyled && styles().indicator, className]}
>
  {#if clipboard.api.copied}{@render copied?.()}{:else}{@render children?.()}{/if}
</Clipboard.Indicator>
