<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"

  export type FieldInputProps = HTMLArkProps<"input">
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { mergeProps } from "@zag-js/svelte"
  import { attachments } from "../../utils/attachments"
  import { Field } from "./field-parts"

  let { ref = $bindable(null), value = $bindable(), ...props }: FieldInputProps = $props()
  const field = Field.useContext()

  const controlProps = $derived(
    mergeProps(
      field?.api.getInputProps() ?? {},
      {
        value,
        oninput: (event: Event & { currentTarget: HTMLInputElement }) => {
          value = event.currentTarget.value
        },
      },
      props,
    ),
  )
</script>

<Ark as="input" bind:ref {...controlProps} {...attachments(props)} />
