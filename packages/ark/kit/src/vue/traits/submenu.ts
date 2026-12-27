import { onBeforeUnmount, onMounted } from "vue"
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
 * <script setup lang="ts">
 * const props = defineProps<{ id?: string }>()
 * const menu = Menu.useMachine(props)
 * const parts = useSubmenu(Menu.useContext(), menu)
 * </script>
 * <template>
 *   <Menu.RootProvider :value="menu" :parts="parts"><slot /></Menu.RootProvider>
 * </template>
 */
export function useSubmenu(
  parent: Scope<any, any> | undefined,
  child: Scope<any, any>,
  options: SubmenuOptions = {},
): PartPatches {
  if (!parent) return {}
  onMounted(() => {
    parent.api.value.setChild(child.service)
    child.api.value.setParent(parent.service)
  })
  onBeforeUnmount(() => parent.api.value.removeChild(child.service))
  const getProps = (): AnyRecord => parent.api.value.getTriggerItemProps(child.api.value)
  return { [options.part ?? "triggerItem"]: { getProps } }
}
