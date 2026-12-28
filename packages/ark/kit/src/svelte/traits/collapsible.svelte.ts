import * as collapsible from "@zag-js/collapsible"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/svelte"
import { getContext, setContext } from "svelte"
import { capitalize } from "../../core/names.js"
import type { AnyRecord } from "../../core/types.js"
import { defineTrait, type PartContext } from "../define-trait.js"
import { useEnvironmentContext, useLocaleContext } from "../environment.js"
import { mountKeys, type MountProps, useUnmounted, withoutControls } from "./presence.svelte.js"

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
  readonly api: AnyRecord
  unmounted: () => boolean
}

/**
 * Animates the size of a part that repeats, with a collapsible for each one, such as an accordion's items. `Root` takes
 * `lazyMount` and `unmountOnExit`.
 */
export function eachCollapsible({ item, content, controls, open }: EachCollapsibleOptions) {
  const ItemKey = Symbol("ark-kit collapsible item")
  const getContentProps = `get${capitalize(content)}Props`

  function useItem(ctx: PartContext<MountProps>): ItemScope {
    const locale = useLocaleContext()
    const getRootNode = useEnvironmentContext()
    const service = useMachine(collapsible.machine, () => {
      const own = ctx.api[getContentProps](ctx.props)
      return {
        id: `${own.id}:collapsible`,
        dir: locale.dir,
        getRootNode: getRootNode as (() => Document) | undefined,
        ids: { content: own.id },
        open: open(ctx.api, ctx.props),
        hiddenUntilFound: own.hidden === "until-found",
      }
    })
    const api = $derived(collapsible.connect(service, normalizeProps))
    return {
      get api() {
        return api
      },
      unmounted: useUnmounted(() => api.visible, ctx.state ?? {}),
    }
  }

  return defineTrait<MountProps, MountProps>({
    name: "eachCollapsible",
    props: mountKeys,
    useScope: ({ props }) => props,
    part: (part, ctx) => {
      if (part === item) {
        setContext(ItemKey, useItem(ctx))
        return undefined
      }
      if (part !== content && !controls?.includes(part)) return undefined
      const scope = getContext<ItemScope | undefined>(ItemKey)
      if (!scope) return undefined
      if (part !== content) return withoutControls(scope.unmounted)
      return () => ({
        unmount: scope.unmounted(),
        getProps: (own) => {
          const { hidden: _hidden, "data-state": _state, ...rest } = ctx.api[getContentProps](own)
          return mergeProps(scope.api.getContentProps(), rest)
        },
      })
    },
  })
}
