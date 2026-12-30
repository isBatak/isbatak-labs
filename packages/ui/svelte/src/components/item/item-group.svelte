<script module lang="ts">
  import type { ItemVariantProps } from "@isbatak/panda-ds/recipes"
  import type { StackProps } from "../stack"

  export type ItemGroupProps = Omit<StackProps, "separator"> & ItemVariantProps
</script>

<script lang="ts">
  import { splitProps } from "@isbatak/panda-ds/helpers"
  import { item } from "@isbatak/panda-ds/recipes"
  import { Stack } from "../stack"
  import { attachments } from "../../utils/attachments"
  import { provideItemProps } from "./item-styles"

  let { ref = $bindable(), ...props }: ItemGroupProps = $props()
  const [variantProps, stackProps] = $derived(splitProps(props, item.variantKeys))
  provideItemProps(() => variantProps)
</script>

<Stack bind:ref gap="0" {...stackProps} {...attachments(props)} />
