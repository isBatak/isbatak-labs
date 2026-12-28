<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Select } from "./select-parts"

  export type SelectHiddenSelectProps = ComponentProps<typeof Select.HiddenSelect>
</script>

<script lang="ts">
  let { ref = $bindable(null), ...props }: SelectHiddenSelectProps = $props()
  const scope = Select.useContext()!
  const collection = $derived(scope.api.collection)
</script>

<Select.HiddenSelect bind:ref {...props}>
  {#if scope.api.value.length === 0}<option value=""></option>{/if}
  {#each collection.items as item (collection.getItemValue(item))}
    <option value={collection.getItemValue(item)} disabled={collection.getItemDisabled(item)}>
      {collection.stringifyItem(item)}
    </option>
  {/each}
</Select.HiddenSelect>
