import { onMount } from "svelte"
import { defineTrait } from "../define-trait.js"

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
    useScope: (ctx) => {
      const { parent, service } = ctx
      if (!parent) return
      onMount(() => {
        parent.api.setChild(service)
        ctx.api.setParent(parent.service)
        const { removeChild } = parent.api
        return () => removeChild(service)
      })
    },
    part: (part, ctx) => {
      const { parent } = ctx
      return part === triggerItem && parent ? { getProps: () => parent.api.getTriggerItemProps(ctx.api) } : undefined
    },
  })
}
