<script module lang="ts">
  import FieldSelect, { type FieldSelectProps } from "../field/field-select.svelte"

  export type NativeSelectFieldProps = FieldSelectProps & { unstyled?: boolean | undefined }
</script>

<script lang="ts">
  import { useNativeSelectStyles } from "./native-select-styles"

  let {
    ref = $bindable(null),
    value = $bindable(),
    unstyled,
    class: className,
    ...props
  }: NativeSelectFieldProps = $props()
  const styles = useNativeSelectStyles()
</script>

<FieldSelect bind:ref bind:value {...props} data-slot="field" class={[!unstyled && styles().field, className]} />
