import { mergeProps } from "@zag-js/svelte"
import { type Component, type Snippet, untrack } from "svelte"
import { createAttachmentKey } from "svelte/attachments"
import { capitalize } from "../core/names.js"
import type { AnyRecord } from "../core/types.js"
import type { PartPatch, Scope } from "./define-trait.js"
import PartView from "./part.svelte"
import { omit, setterOf } from "./props.js"
import RootView from "./root.svelte"
import type { PartElement, PropsFn } from "./types.js"

/** What `render.svelte` renders. Every field is a getter, so it follows the machine. */
export interface View {
  readonly unmounted?: boolean
  /** Without one, only the children render. */
  readonly tag?: PartElement | undefined
  readonly attrs?: AnyRecord
  readonly state?: unknown
  readonly propsFn?: PropsFn
  /** Text before the children. */
  readonly text?: string | number | null | undefined
  readonly children?: Snippet<[unknown]> | undefined
  /** What the children are given, for a `Context`. */
  readonly args?: unknown
  readonly asChild?: Snippet<[PropsFn]> | undefined
  readonly render?: Snippet<[PropsFn, unknown]> | undefined
}

/** Runs once while a component initialises. `uid` is only set for a component made with `rooted`. */
export type Setup = (props: AnyRecord, uid: string) => View

const wrap = (view: Component<any>, setup: Setup) =>
  ((internals: never, props: AnyRecord) => view(internals, { setup, props })) as unknown as Component<any>

/** A component from a setup function. It gets the raw props, whose setters tell which ones are bound. */
export const component = (setup: Setup) => wrap(PartView, setup)

/** `component` with an id that is the same on the server and in the browser. */
export const rooted = (setup: Setup) => wrap(RootView, setup)

const rendering = ["children", "asChild", "render", "ref"]

export interface PartOptions {
  scope: Scope<AnyRecord>
  part: string
  tag: PartElement
  /** The part's own props, for its getter. */
  own: () => AnyRecord
  /** Every prop the user passed. */
  props: AnyRecord
  /** The ones that are not for the element. */
  taken: readonly string[]
  text?: (() => string | number | null | undefined) | undefined
  /** `undefined` when nothing can patch the part. */
  patches?: (() => PartPatch[]) | undefined
}

/** The attachment that passes an element to `bind:ref` and to the patches, and `null` once it is gone. */
function refProps(props: AnyRecord, refs: () => PartPatch["ref"][]) {
  return {
    [createAttachmentKey()]: (node: Element) => {
      const tell = (element: Element | null) => {
        for (const ref of refs()) ref?.(element)
        setterOf(props, "ref")?.call(props, element)
      }
      untrack(() => tell(node))
      return () => untrack(() => tell(null))
    },
  }
}

export function useElementView(
  props: AnyRecord,
  options: {
    tag: () => PartElement
    attrs: () => AnyRecord
    state: () => unknown
    refs?: (() => PartPatch["ref"][]) | undefined
    unmounted?: (() => boolean) | undefined
    text?: PartOptions["text"]
  },
): View {
  const ref = refProps(props, options.refs ?? (() => []))
  const attrs = $derived({ ...options.attrs(), ...ref })
  return {
    get unmounted() {
      return options.unmounted?.() ?? false
    },
    get tag() {
      return options.tag()
    },
    get attrs() {
      return attrs
    },
    get state() {
      return options.state() ?? {}
    },
    propsFn: (given) => (given ? { ...mergeProps(attrs, given), ...ref } : attrs),
    get text() {
      return options.text?.()
    },
    get children() {
      return props.children
    },
    get asChild() {
      return props.asChild
    },
    get render() {
      return props.render
    },
  }
}

/** The view of a part. Call it while the component initialises. */
export function usePartView({ scope, part, tag, own, props, taken, text, patches }: PartOptions): View {
  const name = capitalize(part)
  const excluded = new Set([...taken, ...rendering])
  const all = $derived(patches?.() ?? [])
  const merged = $derived.by(() => {
    let getProps = scope.api[`get${name}Props`] as (props: AnyRecord) => AnyRecord
    for (const patch of all) getProps = patch.getProps ?? getProps
    return mergeProps(getProps(own()), ...all.map((patch) => patch.props ?? {}), omit(props, excluded))
  })
  return useElementView(props, {
    tag: () => tag,
    attrs: () => merged,
    state: () => scope.api[`get${name}State`]?.(own()),
    refs: () => all.map((patch) => patch.ref),
    unmounted: () => all.some((patch) => patch.unmount),
    text,
  })
}
