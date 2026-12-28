<script lang="ts">
  import { SearchInput, useSearchInput } from "../src/components/search-input"

  const id = $props.id()
  const search = useSearchInput({ id, defaultValue: "tabs" })
</script>

<button type="button" onclick={() => search.api.setValue("menu")}>{search.api.value}</button>
<SearchInput.RootProvider value={search}>
  <SearchInput.Input />
</SearchInput.RootProvider>
