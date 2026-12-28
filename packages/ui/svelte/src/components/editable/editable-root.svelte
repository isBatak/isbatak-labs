<script module lang="ts">
  import { editable, type EditableVariantProps } from "@isbatak/panda-ds/recipes"
  import type { EditableRootBaseProps } from "./editable-parts.svelte"

  export type EditableRootProps = EditableRootBaseProps & EditableVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { attachments } from "../../utils/attachments"
  import { Editable, editableKeys, useEditable, type UseEditableProps } from "./editable-parts.svelte"
  import { provideEditableStyles } from "./editable-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    edit = $bindable(),
    unstyled,
    class: className,
    ...props
  }: EditableRootProps = $props()

  const id = $props.id()
  const [variantProps, localProps] = $derived(editable.splitVariantProps(props))
  const styles = $derived(editable(variantProps))
  provideEditableStyles(() => styles)

  const given = $derived(localProps as UseEditableProps)
  const machineProps = $derived(
    Object.fromEntries(editableKeys.map((key) => [key, given[key]])) as UseEditableProps,
  )
  const partProps = $derived(
    Object.fromEntries(
      Object.entries(localProps).filter(([key]) => !(editableKeys as readonly string[]).includes(key)),
    ),
  )
  const scope = useEditable(() => ({
    ...machineProps,
    id: machineProps.id ?? id,
    value,
    edit,
    onValueChange: (details) => {
      value = details.value
      machineProps.onValueChange?.(details)
    },
    onEditChange: (details) => {
      edit = details.edit
      machineProps.onEditChange?.(details)
    },
  }))
</script>

<Editable.RootProvider
  bind:ref
  value={scope}
  {...partProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
