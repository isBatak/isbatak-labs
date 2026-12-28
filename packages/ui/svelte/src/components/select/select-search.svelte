<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"

  export type SelectSearchProps = HTMLArkProps<"input"> & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { useSelectStyles } from "./select-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    unstyled,
    class: className,
    oninput,
    ...props
  }: SelectSearchProps = $props()
  const styles = useSelectStyles()
</script>

<Ark
  as="input"
  bind:ref
  type="search"
  autocomplete="off"
  {...props}
  {value}
  oninput={(event: Event & { currentTarget: EventTarget & HTMLInputElement }) => {
    value = event.currentTarget.value
    oninput?.(event)
  }}
  data-slot="search"
  class={[!unstyled && styles().search, className]}
/>
