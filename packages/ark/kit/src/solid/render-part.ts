import type { JSX } from "@solidjs/web"
import { mergeProps } from "@zag-js/solid"
import { type Accessor, createComponent, createMemo, Show, untrack } from "solid-js"
import { capitalize } from "../core/names"
import type { AnyRecord } from "../core/types"
import type { PartPatch } from "./define-trait"
import { ark, composeRefs } from "./factory"
import type { PartElement } from "./types"

export interface RenderPartOptions {
  api: Accessor<AnyRecord>
  part: string
  tag: PartElement
  /** The part's own props, for its getter. */
  props: Accessor<AnyRecord>
  /** The user's other props, for the element. */
  local: AnyRecord
  /** Rendered before the user's children. */
  extra?: (() => JSX.Element) | undefined
  /** `undefined` when nothing can patch the part. */
  patches?: Accessor<PartPatch[]> | undefined
}

export function renderPart({ api, part, tag, props, local, extra, patches }: RenderPartOptions): JSX.Element {
  const name = capitalize(part)
  const Element = (typeof tag === "string" ? ark[tag] : tag) as (props: AnyRecord) => JSX.Element

  function element() {
    const partProps = createMemo<AnyRecord>(() => {
      let getProps = api()[`get${name}Props`] as (props: AnyRecord) => AnyRecord
      for (const patch of patches?.() ?? []) getProps = patch.getProps ?? getProps
      return getProps(props())
    })
    const patchProps = createMemo<AnyRecord>(() => {
      const all = patches?.().map((patch) => patch.props ?? {}) ?? []
      return all.length > 1 ? (mergeProps as (...sources: AnyRecord[]) => AnyRecord)(...all) : (all[0] ?? {})
    })
    const added: AnyRecord = {
      get state() {
        return api()[`get${name}State`]?.(props())
      },
    }
    const refs = untrack(() => patches?.().map((patch) => patch.ref) ?? []).filter(Boolean)
    if (refs.length) {
      Object.defineProperty(added, "ref", { enumerable: true, get: () => composeRefs(...refs, local.ref) })
    }
    if (extra) {
      Object.defineProperty(added, "children", { enumerable: true, get: () => [extra(), local.children] })
    }
    return createComponent(Element, mergeProps(partProps, patchProps, local, added))
  }

  if (!patches) return element()
  return createComponent(Show, {
    get when() {
      return !patches().some((patch) => patch.unmount)
    },
    get children() {
      return untrack(patches).reduce<() => JSX.Element>(
        (inner, { wrap }) => (wrap ? () => wrap(inner) : inner),
        element,
      )() as never
    },
  }) as JSX.Element
}
