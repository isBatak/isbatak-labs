<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { parts } from "./code-preview-parts.js"

  export type CodePreviewPreviewProps = Omit<ComponentProps<typeof parts.Preview>, "asChild" | "render">
</script>

<script lang="ts">
  import { LocaleProvider } from "@isbatak/ark-kit/svelte"

  let { ref = $bindable(null), children, ...props }: CodePreviewPreviewProps = $props()
  const codePreview = parts.useContext()!
</script>

<parts.Preview bind:ref {...props}>
  <LocaleProvider locale={codePreview.api.previewLocale}>
    {@render children?.()}
  </LocaleProvider>
</parts.Preview>
