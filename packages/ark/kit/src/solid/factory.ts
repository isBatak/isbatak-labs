import { dynamic, type JSX, type ValidComponent } from "@solidjs/web"
import { mergeProps } from "@zag-js/solid"
import { type Accessor, createComponent, omit, untrack } from "solid-js"
import type { AnyRecord } from "../core/types"

type Assign<T, U> = Omit<T, keyof U> & U

type EmptyState = Record<never, never>

export type Tag = keyof JSX.IntrinsicElements & string

/** The part's props to spread. Pass your own to merge them, so handlers, classes, styles and refs of both apply. */
export type PropsFn<T extends Tag = any> = (props?: JSX.IntrinsicElements[T]) => AnyRecord

export interface PolymorphicProps<State = EmptyState, T extends Tag = any> {
  /** Render another element in place of the part's own: `asChild={(props) => <a {...props()} />}`. */
  asChild?: ((props: PropsFn<T>) => JSX.Element) | undefined
  /** `asChild` with the part's state: `render={(props, state) => <a {...props()} data-open={state().open} />}`. */
  render?: ((props: PropsFn<T>, state: Accessor<State>) => JSX.Element) | undefined
}

export type HTMLProps<T extends Tag> = JSX.IntrinsicElements[T]

export type HTMLArkProps<T extends Tag, State = EmptyState> = Assign<HTMLProps<T>, PolymorphicProps<State, T>>

type FactoryProps<P, T extends Tag = any> = Assign<P, PolymorphicProps<any, T>> & { state?: unknown }

type Factory = { [T in Tag]: (props: FactoryProps<JSX.IntrinsicElements[T], T>) => JSX.Element } & {
  <P extends AnyRecord>(component: (props: P) => JSX.Element): (props: FactoryProps<P>) => JSX.Element
}

export function composeRefs(...refs: unknown[]) {
  const given = refs.filter(Boolean)
  return given.length > 1 ? given : given[0]
}

function withRender(tag: ValidComponent) {
  const Component = (typeof tag === "string" ? dynamic(() => tag, { static: true }) : tag) as (
    props: AnyRecord,
  ) => JSX.Element
  return function Element(props: AnyRecord) {
    const local = omit(props, "asChild", "render", "state") as AnyRecord
    const { render, asChild } = untrack(() => ({ render: props.render, asChild: props.asChild }))
    const custom = render ?? asChild
    if (!custom) return createComponent(Component, local) as JSX.Element
    if (render && asChild) throw new Error("[ark-kit] `asChild` and `render` cannot be used together.")
    const propsFn: PropsFn = (own) => {
      if (!own) return local
      return mergeProps(local, own, {
        get ref() {
          return composeRefs(local.ref, (own as AnyRecord).ref)
        },
      })
    }
    return custom(propsFn, () => props.state ?? {})
  }
}

const cache = new Map<string, unknown>()

/** `ark.div`, `ark.button` and so on: the element, with `asChild` and `render`. `ark(Component)` adds them to yours. */
export const ark = new Proxy(withRender, {
  get(_, tag: string) {
    if (!cache.has(tag)) cache.set(tag, withRender(tag))
    return cache.get(tag)
  },
}) as unknown as Factory
