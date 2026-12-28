<script module lang="ts">
  import type { HTMLArkProps } from "@isbatak/ark-kit/svelte"

  export interface FieldTextareaProps extends HTMLArkProps<"textarea"> {
    /** Grows with its content. */
    autoresize?: boolean | undefined
  }
</script>

<script lang="ts">
  import { Ark } from "@isbatak/ark-kit/svelte"
  import { autoresizeTextarea } from "@zag-js/dom-query/auto-resize"
  import { mergeProps } from "@zag-js/svelte"
  import { attachments } from "../../utils/attachments"
  import { Field } from "./field-parts"

  let { ref = $bindable(null), value = $bindable(), autoresize, ...props }: FieldTextareaProps = $props()
  const field = Field.useContext()

  $effect(() => {
    if (autoresize) return autoresizeTextarea(ref as HTMLTextAreaElement | null)
  })

  const controlProps = $derived(
    mergeProps(
      field?.api.getTextareaProps() ?? {},
      {
        value,
        style: autoresize ? "resize: none" : undefined,
        oninput: (event: Event & { currentTarget: HTMLTextAreaElement }) => {
          value = event.currentTarget.value
        },
      },
      props,
    ),
  )
</script>

<Ark as="textarea" bind:ref {...controlProps} {...attachments(props)} />
