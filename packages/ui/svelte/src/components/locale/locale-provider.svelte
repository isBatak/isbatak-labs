<script module lang="ts">
  import type { LocaleProviderProps as KitLocaleProviderProps } from "@isbatak/ark-kit/svelte"

  export type LocaleProviderProps = KitLocaleProviderProps
</script>

<script lang="ts">
  import { LocaleProvider as ArkLocaleProvider } from "@ark-ui/svelte/locale"
  import { LocaleProvider } from "@isbatak/ark-kit/svelte"

  let { locale, children }: LocaleProviderProps = $props()
</script>

<LocaleProvider {locale}>
  <ArkLocaleProvider {locale} {children} />
</LocaleProvider>
