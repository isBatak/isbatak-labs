import type { ComponentProps, JSX, JSXElementConstructor, RefAttributes } from "react"
import type { HTMLProps, PolymorphicProps } from "./factory"

type SvgTag = Exclude<keyof SVGElementTagNameMap & keyof JSX.IntrinsicElements, keyof HTMLElementTagNameMap>

export type Tag = (keyof HTMLElementTagNameMap & keyof JSX.IntrinsicElements) | SvgTag

type ElementOf<T extends Tag> = T extends keyof HTMLElementTagNameMap
  ? HTMLElementTagNameMap[T]
  : T extends SvgTag
    ? SVGElementTagNameMap[T]
    : never

type Assign<T, U> = Omit<T, keyof U> & U

export type PartElement = Tag | JSXElementConstructor<any>

type EmptyState = Record<never, never>

export type AnyRecord = Record<string, any>

type Getter<Api, K extends string> = Api[`get${Capitalize<K>}Props` & keyof Api]

export type PartName<Api> = {
  [M in keyof Api]: M extends `get${infer N}Props` ? Uncapitalize<N> : never
}[keyof Api]

export type PartPropsOf<Api, K extends string> =
  Getter<Api, K> extends (...args: infer A) => unknown ? (A extends [] ? EmptyState : NonNullable<A[0]>) : EmptyState

export type PartStateOf<Api, K extends string> = `get${Capitalize<K>}State` extends keyof Api
  ? Api[`get${Capitalize<K>}State`] extends (...args: never[]) => infer S
    ? S
    : EmptyState
  : EmptyState

type FormTag = "input" | "select" | "textarea"

type PartHTMLProps<T extends Tag> = T extends FormTag
  ? HTMLProps<T>
  : Omit<HTMLProps<T>, "defaultChecked" | "defaultValue">

export type ElementProps<T extends PartElement, Own = EmptyState, State = EmptyState> = T extends Tag
  ? Assign<PartHTMLProps<T>, Own & PolymorphicProps<State>> & RefAttributes<ElementOf<T>>
  : Assign<ComponentProps<T>, Own & PolymorphicProps<State>>
