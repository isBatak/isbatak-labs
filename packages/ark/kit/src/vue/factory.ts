import { cloneVNode, Comment, type Component, defineComponent, Fragment, h, type NativeElements, type VNode } from "vue"
import type { AnyRecord } from "../core/types"
import { declareProps, mergeElementProps } from "./props"
import type { PartComponent, PolymorphicProps, PolymorphicSlots, Tag } from "./types"

type Assign<T, U> = Omit<T, keyof U> & U

export type HTMLProps<T extends Tag> = NativeElements[T]

export type HTMLArkProps<T extends Tag> = Assign<HTMLProps<T>, PolymorphicProps>

type FactoryProps<P> = Assign<P, PolymorphicProps> & { state?: unknown }

type Factory = { [T in Tag]: PartComponent<FactoryProps<NativeElements[T]>, PolymorphicSlots<any>> } & {
  <P>(component: new (...args: any[]) => { $props: P }): PartComponent<FactoryProps<P>, PolymorphicSlots<any>>
  (component: Component): PartComponent<FactoryProps<AnyRecord>, PolymorphicSlots<any>>
}

const voidTags = new Set(["area", "br", "col", "embed", "hr", "img", "input", "link", "source", "track", "wbr"])

const flatten = (nodes: VNode[]): VNode[] =>
  nodes.flatMap((node) =>
    node.type === Fragment && Array.isArray(node.children) ? flatten(node.children as VNode[]) : [node],
  )

/** Gives the props to the first element among the children, whose own win. */
function renderChild(props: AnyRecord, children: VNode[] = []) {
  const nodes = flatten(children)
  const index = nodes.findIndex((node) => node.type !== Comment)
  const child = nodes[index]
  if (!child) return nodes
  const { ref: _, key: _key, ...own } = (child.props ?? {}) as AnyRecord
  nodes[index] = cloneVNode({ ...child, props: null } as VNode, mergeElementProps(props, own))
  return nodes.length === 1 ? nodes[0] : nodes
}

function withRender(tag: string | Component) {
  return defineComponent({
    name: typeof tag === "string" ? `ark.${tag}` : "ark",
    inheritAttrs: false,
    props: declareProps(["asChild", "state"], ["asChild"]),
    setup(props: AnyRecord, { attrs, slots }) {
      return () => {
        if (slots.render) {
          if (props.asChild) throw new Error("[ark-kit] `asChild` and the `render` slot cannot be used together.")
          return slots.render({ props: attrs, state: props.state ?? {} })
        }
        if (props.asChild) return renderChild(attrs, slots.default?.())
        if (typeof tag === "string") return h(tag, attrs, voidTags.has(tag) ? undefined : slots.default?.())
        return h(tag, attrs, slots)
      }
    },
  })
}

const cache = new Map<string, unknown>()

/**
 * `ark.div`, `ark.button` and so on: the element, with `asChild` and a `render` slot. `ark(Component)` adds them to
 * yours.
 */
export const ark = new Proxy(withRender, {
  get(_, tag: string) {
    if (!cache.has(tag)) cache.set(tag, withRender(tag))
    return cache.get(tag)
  },
}) as unknown as Factory
