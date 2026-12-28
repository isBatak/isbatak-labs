<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Checkbox } from "./checkbox-parts"
  import { type CheckboxVariantProps, checkbox } from "@isbatak/panda-ds/recipes"

  export type CheckboxRootProps = ComponentProps<typeof Checkbox.Root> &
    CheckboxVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCheckboxGroup } from "./checkbox-group-context"
  import { provideCheckboxStyles } from "./checkbox-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    checked = $bindable(),
    unstyled,
    class: className,
    ...props
  }: CheckboxRootProps = $props()
  const group = useCheckboxGroup()
  const grouped = $derived(group !== undefined && props.value !== undefined)
  const [variantProps, localProps] = $derived(checkbox.splitVariantProps(props))
  const styles = $derived(checkbox(variantProps))
  provideCheckboxStyles(() => styles)
</script>

<Checkbox.Root
  bind:ref
  bind:checked={() => (grouped ? undefined : checked), (next) => (checked = next)}
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
