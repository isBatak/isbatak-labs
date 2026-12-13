import { useEffect } from "react"
import { defineTrait } from "../define-trait"

export interface SubmenuOptions {
  /** The part that opens the submenu from the parent menu. Defaults to `"triggerItem"`. */
  part?: string | undefined
}

/**
 * Nests a `Root` inside another `Root` of the same parts as a submenu, the way `@zag-js/menu` does it: links the two
 * services once mounted and renders the trigger item from the parent menu's `getTriggerItemProps(childApi)`. Place the
 * trigger item inside the submenu's `Root`.
 */
export function submenu(options: SubmenuOptions = {}) {
  const triggerItem = options.part ?? "triggerItem"
  return defineTrait({
    name: "submenu",
    scope: ({ api, service, parent }) => {
      useEffect(() => {
        if (!parent) return
        parent.api.setChild(service)
        api.setParent(parent.service)
        // Link once, like Ark: the services stay the same for the menus' lifetime.
      }, [])
    },
    part: (part, { api, parent }) =>
      part === triggerItem && parent ? { getProps: () => parent.api.getTriggerItemProps(api) } : undefined,
  })
}
