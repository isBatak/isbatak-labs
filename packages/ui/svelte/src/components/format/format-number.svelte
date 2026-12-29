<script module lang="ts">
  import type { FormatOptionProps } from "./options"

  export interface FormatNumberProps extends FormatOptionProps<Intl.NumberFormatOptions> {
    value: number
  }
</script>

<script lang="ts">
  import { useLocaleContext } from "@isbatak/ark-kit/svelte"
  import { formatNumber } from "@zag-js/utils/i18n"
  import { toFormatOptions } from "./options"

  let { value, ...options }: FormatNumberProps = $props()
  const locale = useLocaleContext()
</script>

{formatNumber(value, locale.locale, toFormatOptions<Intl.NumberFormatOptions>(options))}
