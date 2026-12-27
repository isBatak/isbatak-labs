import { onSettled } from "solid-js"
import type { AnyRecord } from "../../core/types"
import type { PartPatches, Scope } from "../define-trait"

export interface SubmenuOptions {
  /** The part that opens the submenu from the parent menu. Defaults to `"triggerItem"`. */
  part?: string | undefined
}

/**
 * Links a submenu to its parent the way `@zag-js/menu` does: connects the two services once mounted, and returns the
 * patch that renders the trigger item from the parent's `getTriggerItemProps(childApi)`. Use it in a `Sub` component:
 *
 * @example
 * function MenuSub(props: MenuSubProps) {
 *   const parent = Menu.useContext()
 *   const menu = Menu.useMachine(props)
 *   const parts = useSubmenu(parent, menu)
 *   return (
 *     <Menu.RootProvider value={menu} parts={parts}>
 *       {props.children}
 *     </Menu.RootProvider>
 *   )
 * }
 */
export function useSubmenu(
  parent: Scope<any, any> | undefined,
  child: Scope<any, any>,
  options: SubmenuOptions = {},
): PartPatches {
  if (!parent) return {}
  onSettled(() => {
    parent.api().setChild(child.service)
    child.api().setParent(parent.service)
    return () => parent.api().removeChild(child.service)
  })
  const getProps = (): AnyRecord => parent.api().getTriggerItemProps(child.api())
  return { [options.part ?? "triggerItem"]: { getProps } }
}
