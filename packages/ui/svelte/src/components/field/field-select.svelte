<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"

  export type FieldSelectProps = HTMLArkProps<"select">
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { mergeProps } from "@zag-js/svelte"
  import { attachments } from "../../utils/attachments"
  import { Field } from "./field-parts"

  let { ref = $bindable(null), value = $bindable(), multiple, ...props }: FieldSelectProps = $props()
  const field = Field.useContext()

  const controlProps = $derived(
    mergeProps(
      field?.api.getSelectProps() ?? {},
      {
        value,
        multiple,
        oninput: (event: Event & { currentTarget: HTMLSelectElement }) => {
          const { selectedOptions, value: selected } = event.currentTarget
          value = multiple ? Array.from(selectedOptions, (option) => option.value) : selected
        },
      },
      props,
    ),
  )
</script>

<Ark as="select" bind:ref {...controlProps} {...attachments(props)} />
