import * as collapsible from "@zag-js/collapsible"
import { normalizeProps, useMachine } from "@zag-js/react"
import { createContext, useContext, useId } from "react"
import { defineTrait } from "../define-trait"
import { useEnvironmentContext, useLocaleContext } from "../environment"
import { capitalize } from "../../core/names"
import type { AnyRecord } from "../../core/types"
import { type MountProps, mountKeys, useMountPatch } from "./presence"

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

/**
 * Animates the size of a part that repeats, with a collapsible for each one, such as an accordion's items. `Root` takes
 * `lazyMount`, `unmountOnExit` and `hideMode`.
 */
export function eachCollapsible({ item, content, controls, open }: EachCollapsibleOptions) {
  const Context = createContext<AnyRecord | null>(null)
  const getContentProps = `get${capitalize(content)}Props`

  function useItem(api: AnyRecord, props: AnyRecord, mountProps: MountProps) {
    const own = api[getContentProps](props)
    const { dir } = useLocaleContext()
    const service = useMachine(collapsible.machine, {
      id: useId(),
      dir,
      getRootNode: useEnvironmentContext(),
      ids: { content: own.id },
      open: open(api, props),
      hiddenUntilFound: own.hidden === "until-found",
    })
    const collapsibleApi = collapsible.connect(service, normalizeProps)
    return { api: collapsibleApi, mount: useMountPatch(collapsibleApi.visible, mountProps) }
  }

  return defineTrait<MountProps, MountProps>({
    name: "eachCollapsible",
    props: mountKeys,
    useScope: ({ props }) => props,
    part: (part, { api, props, state }) => {
      if (part === item) {
        const value = useItem(api, props, state ?? {})
        return { wrap: (element) => <Context.Provider value={value}>{element}</Context.Provider> }
      }
      if (part !== content && !controls?.includes(part)) return undefined
      const scope = useContext(Context)
      if (!scope) return undefined
      if (part !== content) return scope.mount.unmount ? { props: { "aria-controls": null } } : undefined
      return {
        ...scope.mount,
        getProps: (own) => {
          const { hidden: _hidden, "data-state": _state, ...rest } = api[getContentProps](own)
          return { ...scope.api.getContentProps(), ...rest }
        },
      }
    },
  })
}
