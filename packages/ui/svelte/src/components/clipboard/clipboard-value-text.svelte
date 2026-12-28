<script module lang="ts">
  import { Ark, type HTMLArkProps } from "@isbatak/ark-kit/svelte"

  export type ClipboardValueTextProps = HTMLArkProps<"span"> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Clipboard } from "./clipboard-parts"
  import { useClipboardStyles } from "./clipboard-styles"

  let { ref = $bindable(null), unstyled, class: className, children, ...props }: ClipboardValueTextProps = $props()
  const styles = useClipboardStyles()
  const clipboard = Clipboard.useContext()!
</script>

<Ark as="span" bind:ref {...props} data-slot="valueText" class={[!unstyled && styles().valueText, className]}>
  {#if children}{@render children()}{:else}{clipboard.api.value}{/if}
</Ark>
