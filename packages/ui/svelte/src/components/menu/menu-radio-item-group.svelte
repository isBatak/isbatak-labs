<script module lang="ts">
  import type { ComponentProps } from "svelte"
  import { Menu, type MenuValueChangeDetails, provideMenuRadioGroup } from "./menu-parts.svelte"

  export type MenuRadioItemGroupProps = Omit<ComponentProps<typeof Menu.ItemGroup>, "id"> & {
    id?: string | undefined
    /** The value of the checked item. */
    value?: string | undefined
    /** Called with the new value when an item is picked. */
    onValueChange?: ((details: MenuValueChangeDetails) => void) | undefined
    unstyled?: boolean | undefined
  }
</script>

<script lang="ts">
  import { useMenuStyles } from "./menu-styles"

  const uid = $props.id()
  let {
    ref = $bindable(null),
    id = uid,
    value = $bindable(),
    onValueChange,
    unstyled,
    class: className,
    ...props
  }: MenuRadioItemGroupProps = $props()
  const styles = useMenuStyles()
  provideMenuRadioGroup({
    get value() {
      return value
    },
    pick: (next) => {
      value = next
      onValueChange?.({ value: next })
    },
  })
</script>

<Menu.ItemGroup bind:ref {id} {...props} data-slot="itemGroup" class={[!unstyled && styles().itemGroup, className]} />
