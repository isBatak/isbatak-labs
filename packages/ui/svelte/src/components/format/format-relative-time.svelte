<script module lang="ts">
  export interface FormatRelativeTimeProps extends Omit<Intl.RelativeTimeFormatOptions, "style"> {
    /**
     * The `style` option of `Intl.RelativeTimeFormat`.
     * @default "long"
     */
    formatStyle?: Intl.RelativeTimeFormatOptions["style"] | undefined
    value: Date
  }
</script>

<script lang="ts">
  import { useLocaleContext } from "@isbatak/ark-kit/svelte"
  import { formatRelativeTime } from "@zag-js/utils/i18n"

  let { value, formatStyle = "long", ...options }: FormatRelativeTimeProps = $props()
  const locale = useLocaleContext()
</script>

{formatRelativeTime(value, locale.locale, { ...options, style: formatStyle })}
