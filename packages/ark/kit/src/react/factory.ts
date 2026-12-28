import { mergeProps } from "@zag-js/core"
import {
  Children,
  type ComponentPropsWithoutRef,
  type ComponentPropsWithRef,
  cloneElement,
  createElement,
  type ElementType,
  isValidElement,
  type JSX,
  type ReactElement,
  type ReactNode,
  useMemo,
} from "react"
import { composeRefs, type PossibleRef } from "./compose-refs"

type EmptyState = Record<never, never>

export type RenderProps = Record<string, any>

export type RenderFn<State> = (props: RenderProps, state: State) => ReactNode

export interface PolymorphicProps<State = EmptyState> {
  /** Render the child element in place of the part's own, with the part's props merged into it. */
  asChild?: boolean | undefined
  /** Render another element with the part's props merged in, or a function of the part's props and state. */
  render?: ReactElement | RenderFn<State> | undefined
}

export type HTMLProps<T extends keyof JSX.IntrinsicElements> = ComponentPropsWithoutRef<T>

export type HTMLArkProps<T extends keyof JSX.IntrinsicElements, State = EmptyState> = HTMLProps<T> &
  PolymorphicProps<State>

type FactoryProps<T extends ElementType> = ComponentPropsWithRef<T> & PolymorphicProps<any> & { state?: unknown }

type Factory = { [T in keyof JSX.IntrinsicElements]: (props: FactoryProps<T>) => ReactElement | null } & {
  <T extends ElementType>(component: T): (props: FactoryProps<T>) => ReactElement | null
}

const lazyType = Symbol.for("react.lazy")

function toElement(node: ReactNode): ReactElement<RenderProps> | undefined {
  if (isValidElement<RenderProps>(node)) return node
  if (typeof node === "object" && node !== null && "$$typeof" in node && (node.$$typeof as unknown) === lazyType) {
    return Children.toArray(node).find((child) => isValidElement<RenderProps>(child))
  }
  return undefined
}

function withRender(component: ElementType) {
  function Element({ asChild, render, state = {}, children, ref, ...props }: RenderProps) {
    if (asChild && render) throw new Error("[ark-kit] `asChild` and `render` cannot be used together.")
    const rendered = typeof render === "function" ? render({ ...props, children }, state) : render
    const target = toElement(render ? rendered : asChild ? children : undefined)
    const targetRef = target?.props.ref as PossibleRef
    const composedRef = useMemo(
      () => (ref && targetRef ? composeRefs([ref, targetRef]) : (ref ?? targetRef)),
      [ref, targetRef],
    )
    if (!render && !asChild) return createElement(component, { ...props, ref }, children)
    if (!target) return typeof render === "function" ? rendered : null
    if (typeof render === "function") return cloneElement(target, { ref: composedRef })
    return cloneElement(target, {
      ...mergeProps(render ? { ...props, children } : props, target.props),
      ref: composedRef,
    })
  }
  Element.displayName = typeof component === "string" ? component : component.displayName || component.name
  return Element
}

const cache = new Map<string, unknown>()

/** `ark.div`, `ark.button` and so on: the element, with `asChild` and `render`. `ark(Component)` adds them to yours. */
export const ark = new Proxy(withRender, {
  get(_, tag: string) {
    if (!cache.has(tag)) cache.set(tag, withRender(tag as ElementType))
    return cache.get(tag)
  },
}) as unknown as Factory
