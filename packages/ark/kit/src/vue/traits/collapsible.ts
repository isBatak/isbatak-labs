import * as collapsible from "@zag-js/collapsible"
import { useMachine } from "@zag-js/vue"
import { computed, type ComputedRef, inject, type InjectionKey, provide, useId } from "vue"
import { capitalize } from "../../core/names"
import type { AnyRecord } from "../../core/types"
import { defineTrait } from "../define-trait"
import { useEnvironmentContext, useLocaleContext } from "../environment"
import { normalizeProps } from "../normalize-props"
import { mergeElementProps } from "../props"
import { mountKeys, type MountProps, useUnmounted, withoutControls } from "./presence"

export interface EachCollapsibleOptions {
  /** The part around each one, such as an accordion's `item`. */
  item: string
  /** The part inside it that opens and closes. */
  content: string
  /** Parts inside it whose `aria-controls` points at the content, left out while it is not mounted. */
  controls?: readonly string[] | undefined
  /** Reads whether this one is open from the api and the item's own props. */
  open: (api: AnyRecord, props: AnyRecord) => boolean
}

interface ItemScope {
  api: ComputedRef<AnyRecord>
  unmounted: ComputedRef<boolean>
}

/**
 * Animates the size of a part that repeats, with a collapsible for each one, such as an accordion's items. `Root` takes
 * `lazyMount` and `unmountOnExit`.
 */
export function eachCollapsible({ item, content, controls, open }: EachCollapsibleOptions) {
  const ItemKey: InjectionKey<ItemScope> = Symbol("ark-kit collapsible item")
  const getContentProps = `get${capitalize(content)}Props`

  function useItem(api: ComputedRef<AnyRecord>, props: ComputedRef<AnyRecord>, mountProps: MountProps): ItemScope {
    const id = useId()
    const locale = useLocaleContext()
    const getRootNode = useEnvironmentContext()
    const service = useMachine(
      collapsible.machine,
      computed(() => {
        const own = api.value[getContentProps](props.value)
        return {
          id,
          dir: locale.value.dir,
          getRootNode,
          ids: { content: own.id },
          open: open(api.value, props.value),
          hiddenUntilFound: own.hidden === "until-found",
        }
      }),
    )
    const itemApi = computed(() => collapsible.connect(service, normalizeProps))
    return { api: itemApi, unmounted: useUnmounted(() => itemApi.value.visible, mountProps) }
  }

  return defineTrait<MountProps, MountProps>({
    name: "eachCollapsible",
    props: mountKeys,
    useScope: ({ props }) => props,
    part: (part, { api, props, state }) => {
      if (part === item) {
        provide(ItemKey, useItem(api, props, state ?? {}))
        return undefined
      }
      if (part !== content && !controls?.includes(part)) return undefined
      const scope = inject(ItemKey, undefined)
      if (!scope) return undefined
      if (part !== content) return withoutControls(scope.unmounted)
      return () => ({
        unmount: scope.unmounted.value,
        getProps: (own) => {
          const { hidden: _hidden, "data-state": _state, ...rest } = api.value[getContentProps](own)
          return mergeElementProps(scope.api.value.getContentProps(), rest)
        },
      })
    },
  })
}
