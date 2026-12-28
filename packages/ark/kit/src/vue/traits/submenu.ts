import { onBeforeUnmount, onMounted } from "vue"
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
      if (!parent) return
      onMounted(() => {
        parent.api.value.setChild(service)
        api.value.setParent(parent.service)
      })
      onBeforeUnmount(() => parent.api.value.removeChild(service))
    },
    part: (part, { api, parent }) =>
      part === triggerItem && parent ? { getProps: () => parent.api.value.getTriggerItemProps(api.value) } : undefined,
  })
}
