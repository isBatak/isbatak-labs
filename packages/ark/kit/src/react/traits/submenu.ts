import { useEffect } from "react"
import type { PartPatches, Scope } from "../define-trait"
import type { AnyRecord } from "../../core/types"

export interface SubmenuOptions {
  /** The part that opens the submenu from the parent menu. Defaults to `"triggerItem"`. */
  part?: string | undefined
}

/**
 * Links a submenu to its parent the way `@zag-js/menu` does: connects the two services once mounted, and returns the
 * patch that renders the trigger item from the parent's `getTriggerItemProps(childApi)`. Use it in a `Sub` component:
 *
 * @example
 * function MenuSub({ children, ...props }: MenuSubProps) {
 *   const parent = Menu.useContext()!
 *   const menu = Menu.useMachine(props)
 *   return (
 *     <Menu.RootProvider value={menu} parts={useSubmenu(parent, menu)}>
 *       {children}
 *     </Menu.RootProvider>
 *   )
 * }
 */
export function useSubmenu(
  parent: Scope<any, any> | undefined,
  child: Scope<any, any>,
  options: SubmenuOptions = {},
): PartPatches {
  useEffect(() => {
    if (!parent) return
    parent.api.setChild(child.service)
    child.api.setParent(parent.service)
    return () => parent.api.removeChild(child.service)
    // Both services live as long as the menus do, so one link is enough.
  }, [])
  if (!parent) return {}
  const getProps = (): AnyRecord => parent.api.getTriggerItemProps(child.api)
  return { [options.part ?? "triggerItem"]: { getProps } }
}
