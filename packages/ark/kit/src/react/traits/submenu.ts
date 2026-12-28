import { useEffect } from "react"
import { defineTrait } from "../define-trait"

export interface SubmenuOptions {
  /** The part that opens the submenu from the parent menu. Defaults to `"triggerItem"`. */
  part?: string | undefined
}

/**
 * Makes a `Root` inside another `Root` of the same parts its submenu, the way `@zag-js/menu` does: connects the two
 * services once mounted, and renders the trigger item from the parent's `getTriggerItemProps(childApi)`. Put the
 * trigger item inside the submenu's `Root`.
 */
export function submenu({ part: triggerItem = "triggerItem" }: SubmenuOptions = {}) {
  return defineTrait({
    name: "submenu",
    useScope: ({ api, service, parent }) => {
      useEffect(() => {
        if (!parent) return
        parent.api.setChild(service)
        api.setParent(parent.service)
        return () => parent.api.removeChild(service)
        // Both services live as long as the menus do, so one link is enough.
      }, [])
    },
    part: (part, { api, parent }) =>
      part === triggerItem && parent ? { getProps: () => parent.api.getTriggerItemProps(api) } : undefined,
  })
}
