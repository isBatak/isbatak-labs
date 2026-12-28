<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Combobox } from "./combobox-parts"

  export type ComboboxHiddenInputProps = Omit<ComponentProps<typeof Combobox.HiddenInput>, "value">
</script>

<script lang="ts">
  let { ref = $bindable(null), ...props }: ComboboxHiddenInputProps = $props()
  const scope = Combobox.useContext()!
</script>

<Combobox.HiddenInput bind:ref {...props} />
{#if scope.service.prop("multiple")}
  {#each scope.api.value as value (value)}
    <Combobox.HiddenInput {value} />
  {/each}
{/if}
