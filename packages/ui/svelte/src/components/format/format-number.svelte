<script module lang="ts">
  export interface FormatNumberProps extends Omit<Intl.NumberFormatOptions, "style"> {
    /** The `style` option of `Intl.NumberFormat`. */
    formatStyle?: Intl.NumberFormatOptions["style"] | undefined
    value: number
  }
</script>

<script lang="ts">
  import { useLocaleContext } from "@isbatak/ark-kit/svelte"
  import { formatNumber } from "@zag-js/utils/i18n"

  let { value, formatStyle, ...options }: FormatNumberProps = $props()
  const locale = useLocaleContext()
</script>

{formatNumber(value, locale.locale, { ...options, style: formatStyle })}
