<script module lang="ts">
  export interface FormatNumberProps extends Intl.NumberFormatOptions {
    value: number
  }
</script>

<script lang="ts">
  import { useLocaleContext } from "@isbatak/ark-kit/svelte"
  import { formatNumber } from "@zag-js/utils/i18n"

  let { value, ...options }: FormatNumberProps = $props()
  const locale = useLocaleContext()
</script>

{formatNumber(value, locale.locale, options)}
