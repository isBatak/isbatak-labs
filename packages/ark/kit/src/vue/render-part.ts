import { type Component, type ComputedRef, h, type Slots, type VNodeChild } from "vue"
import { capitalize } from "../core/names"
import type { AnyRecord } from "../core/types"
import type { PartPatch } from "./define-trait"
import { ark } from "./factory"
import { mergeElementProps } from "./props"
import type { PartElement, Tag } from "./types"

export interface RenderPartOptions {
  api: ComputedRef<AnyRecord>
  part: string
  tag: PartElement
  /** The part's own props, for its getter. */
  props: ComputedRef<AnyRecord>
  /** The user's other props, for the element. */
  attrs: AnyRecord
  slots: Slots
  /** Rendered before the user's children. */
  extra?: (() => VNodeChild) | undefined
  /** `undefined` when nothing can patch the part. */
  patches?: (() => PartPatch[]) | undefined
}

/** A ref on a component gives its instance, whose element can follow a comment. */
function elementOf(target: any): Element | null {
  let node: Node | null = target?.$el ?? target ?? null
  while (node && node.nodeType !== 1) node = node.nextSibling
  return node as Element | null
}

/** Returns the render function of a part. Call it in `setup`. */
export function useRenderedPart({ api, part, tag, props, attrs, slots, extra, patches }: RenderPartOptions) {
  const name = capitalize(part)
  const element = (typeof tag === "string" ? ark[tag as Tag] : tag) as Component
  const content = extra ? { ...slots, default: () => [extra(), slots.default?.()] } : slots
  let refs: PartPatch["ref"][] = []
  const ref = (target: unknown) => {
    const node = elementOf(target)
    for (const patchRef of refs) patchRef?.(node)
  }

  return () => {
    const all = patches?.() ?? []
    if (all.some((patch) => patch.unmount)) return null
    refs = all.map((patch) => patch.ref).filter(Boolean)
    let getProps = api.value[`get${name}Props`] as (props: AnyRecord) => AnyRecord
    for (const patch of all) getProps = patch.getProps ?? getProps
    const merged = mergeElementProps(getProps(props.value), ...all.map((patch) => patch.props), attrs)
    const state = api.value[`get${name}State`]?.(props.value)
    if (state !== undefined) merged.state = state
    if (refs.length) merged.ref = ref
    return h(element, merged, content)
  }
}
