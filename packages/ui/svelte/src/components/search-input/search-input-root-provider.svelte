<script module lang="ts">
  import { SearchInput } from "@isbatak/ark-search-input/svelte"
  import { searchInput, type SearchInputVariantProps } from "@isbatak/panda-ds/recipes"

  export type SearchInputRootProviderProps = SearchInput.RootProviderProps & SearchInputVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { provideSearchInputStyles } from "./search-input-styles"
  import { attachments } from "../../utils/attachments"

  let { ref = $bindable(null), unstyled, class: className, ...props }: SearchInputRootProviderProps = $props()
  const [variantProps, localProps] = $derived(searchInput.splitVariantProps(props))
  const styles = $derived(searchInput(variantProps))
  provideSearchInputStyles(() => styles)
</script>

<SearchInput.RootProvider bind:ref {...localProps} {...attachments(props)} data-slot="root" class={[!unstyled && styles.root, className]} />
