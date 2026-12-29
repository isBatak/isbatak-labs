<script module lang="ts">
  import type { FormatOptionProps } from "./options"

  export interface FormatRelativeTimeProps extends FormatOptionProps<Intl.RelativeTimeFormatOptions> {
    value: Date
  }
</script>

<script lang="ts">
  import { useLocaleContext } from "@isbatak/ark-kit/svelte"
  import { formatRelativeTime } from "@zag-js/utils/i18n"
  import { toFormatOptions } from "./options"

  let { value, ...options }: FormatRelativeTimeProps = $props()
  const locale = useLocaleContext()
</script>

{formatRelativeTime(value, locale.locale, toFormatOptions<Intl.RelativeTimeFormatOptions>(options))}
