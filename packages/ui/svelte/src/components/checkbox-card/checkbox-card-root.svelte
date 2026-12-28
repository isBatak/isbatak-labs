<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Checkbox } from "../checkbox/checkbox-parts"
  import { type CheckboxCardVariantProps, checkboxCard } from "@isbatak/panda-ds/recipes"

  export type CheckboxCardRootProps = ComponentProps<typeof Checkbox.Root> &
    CheckboxCardVariantProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useCheckboxGroup } from "../checkbox/checkbox-group-context"
  import { provideCheckboxCardStyles } from "./checkbox-card-styles"
  import { attachments } from "../../utils/attachments"

  let {
    ref = $bindable(null),
    checked = $bindable(),
    unstyled,
    class: className,
    ...props
  }: CheckboxCardRootProps = $props()
  const group = useCheckboxGroup()
  const grouped = $derived(group !== undefined && props.value !== undefined)
  const [variantProps, localProps] = $derived(checkboxCard.splitVariantProps(props))
  const styles = $derived(checkboxCard(variantProps))
  provideCheckboxCardStyles(() => styles)
</script>

<Checkbox.Root
  bind:ref
  bind:checked={() => (grouped ? undefined : checked), (next) => (checked = next)}
  {...localProps}
  {...attachments(props)}
  data-slot="root"
  class={[!unstyled && styles.root, className]}
/>
