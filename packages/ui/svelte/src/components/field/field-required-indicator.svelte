<script module lang="ts">
  import type { ComponentProps, Snippet } from "svelte"
  import { Field } from "./field-parts"

  export type FieldRequiredIndicatorProps = Omit<ComponentProps<typeof Field.Indicator>, "type"> & {
    /** Shown while the field is not required. */
    fallback?: Snippet | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useFieldStyles } from "./field-styles"

  let {
    ref = $bindable(null),
    unstyled,
    class: className,
    children,
    fallback,
    ...props
  }: FieldRequiredIndicatorProps = $props()
  const field = Field.useContext()
  const styles = useFieldStyles()
</script>

{#if field?.api.required}
  <Field.Indicator
    bind:ref
    {...props}
    type="required"
    data-slot="requiredIndicator"
    class={[!unstyled && styles().requiredIndicator, className]}
  >
    {#if children}{@render children()}{:else}*{/if}
  </Field.Indicator>
{:else}
  {@render fallback?.()}
{/if}
