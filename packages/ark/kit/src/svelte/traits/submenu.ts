import { onMount } from "svelte"
import type { AnyRecord } from "../../core/types.js"
import type { PartPatches, Scope } from "../define-trait.js"

export interface SubmenuOptions {
  /** The part that opens the submenu from the parent menu. Defaults to `"triggerItem"`. */
  part?: string | undefined
}

/**
 * Links a submenu to its parent the way `@zag-js/menu` does: connects the two services once mounted, and returns the
 * patch that renders the trigger item from the parent's `getTriggerItemProps(childApi)`. Use it in a `Sub` component:
 *
 * @example
 * <script lang="ts">
 *   let { children } = $props()
 *   const id = $props.id()
 *   const menu = Menu.useMachine({ id })
 *   const parts = useSubmenu(Menu.useContext(), menu)
 * </script>
 *
 * <Menu.RootProvider value={menu} {parts}>{@render children?.()}</Menu.RootProvider>
 */
export function useSubmenu(
  parent: Scope<any, any> | undefined,
  child: Scope<any, any>,
  options: SubmenuOptions = {},
): PartPatches {
  if (!parent) return {}
  onMount(() => {
    parent.api.setChild(child.service)
    child.api.setParent(parent.service)
    const { removeChild } = parent.api
    return () => removeChild(child.service)
  })
  const getProps = (): AnyRecord => parent.api.getTriggerItemProps(child.api)
  return { [options.part ?? "triggerItem"]: { getProps } }
}
