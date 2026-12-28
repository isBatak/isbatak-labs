<script module lang="ts">
  import type { FormatTimeOptions } from "@zag-js/utils/i18n"

  export interface FormatTimeProps extends FormatTimeOptions {
    value: string | Date
  }
</script>

<script lang="ts">
  import { useLocaleContext } from "@isbatak/ark-kit/svelte"
  import { formatTime } from "@zag-js/utils/i18n"

  let { value, ...options }: FormatTimeProps = $props()
  const locale = useLocaleContext()
</script>

{formatTime(value, locale.locale, options)}
