import type { JSX } from "@solidjs/web"
import * as collapsible from "@zag-js/collapsible"
import { useMachine } from "@zag-js/solid"
import { type Accessor, createComponent, createContext, createMemo, createUniqueId, useContext } from "solid-js"
import { capitalize } from "../../core/names"
import type { AnyRecord } from "../../core/types"
import { defineTrait } from "../define-trait"
import { useEnvironmentContext, useLocaleContext } from "../environment"
import { mountKeys, type MountProps, useUnmounted, withoutControls } from "./presence"
import { normalizeProps } from "../normalize-props"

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
  api: Accessor<AnyRecord>
  unmounted: Accessor<boolean>
}

/**
 * Animates the size of a part that repeats, with a collapsible for each one, such as an accordion's items. `Root` takes
 * `lazyMount` and `unmountOnExit`.
 */
export function eachCollapsible({ item, content, controls, open }: EachCollapsibleOptions) {
  const ItemContext = createContext<ItemScope | null>(null)
  const getContentProps = `get${capitalize(content)}Props`

  function useItem(api: Accessor<AnyRecord>, props: Accessor<AnyRecord>, mountProps: MountProps): ItemScope {
    const id = createUniqueId()
    const locale = useLocaleContext()
    const getRootNode = useEnvironmentContext()
    const service = useMachine(collapsible.machine, () => {
      const own = api()[getContentProps](props())
      return {
        id,
        dir: locale().dir,
        getRootNode,
        ids: { content: own.id },
        open: open(api(), props()),
        hiddenUntilFound: own.hidden === "until-found",
      }
    })
    const itemApi = createMemo(() => collapsible.connect(service, normalizeProps))
    return { api: itemApi, unmounted: useUnmounted(() => itemApi().visible, mountProps) }
  }

  return defineTrait<MountProps, MountProps>({
    name: "eachCollapsible",
    props: mountKeys,
    useScope: ({ props }) => props,
    part: (part, { api, props, state }) => {
      if (part === item) {
        const value = useItem(api, props, state ?? {})
        return {
          wrap: (children) =>
            createComponent(ItemContext, {
              value,
              get children() {
                return children()
              },
            }) as JSX.Element,
        }
      }
      if (part !== content && !controls?.includes(part)) return undefined
      const scope = useContext(ItemContext)
      if (!scope) return undefined
      if (part !== content) return withoutControls(scope.unmounted)
      return {
        get unmount() {
          return scope.unmounted()
        },
        getProps: (own) => {
          const { hidden: _hidden, "data-state": _state, ...rest } = api()[getContentProps](own)
          return { ...scope.api().getContentProps(), ...rest }
        },
      }
    },
  })
}
