<script module lang="ts">
  export interface FormatRelativeTimeProps extends Intl.RelativeTimeFormatOptions {
    value: Date
  }
</script>

<script lang="ts">
  import { useLocaleContext } from "@isbatak/ark-kit/svelte"
  import { formatRelativeTime } from "@zag-js/utils/i18n"

  let { value, ...options }: FormatRelativeTimeProps = $props()
  const locale = useLocaleContext()
</script>

{formatRelativeTime(value, locale.locale, options)}
