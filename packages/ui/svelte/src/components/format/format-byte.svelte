<script module lang="ts">
  import type { FormatBytesOptions } from "@zag-js/utils/i18n"

  export interface FormatByteProps extends FormatBytesOptions {
    value: number
  }
</script>

<script lang="ts">
  import { useLocaleContext } from "@isbatak/ark-kit/svelte"
  import { formatBytes } from "@zag-js/utils/i18n"

  let { value, ...options }: FormatByteProps = $props()
  const locale = useLocaleContext()
</script>

{formatBytes(value, locale.locale, options)}
