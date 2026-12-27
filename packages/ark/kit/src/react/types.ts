import type { ComponentProps, JSX, JSXElementConstructor, RefAttributes } from "react"
import type { HTMLProps, PolymorphicProps } from "./factory"

type SvgTag = Exclude<keyof SVGElementTagNameMap & keyof JSX.IntrinsicElements, keyof HTMLElementTagNameMap>

export type Tag = (keyof HTMLElementTagNameMap & keyof JSX.IntrinsicElements) | SvgTag

type ElementOf<T extends Tag> = T extends keyof HTMLElementTagNameMap
  ? HTMLElementTagNameMap[T]
  : T extends SvgTag
    ? SVGElementTagNameMap[T]
    : never

export type PartElement = Tag | JSXElementConstructor<any>

type Assign<T, U> = Omit<T, keyof U> & U

type EmptyState = Record<never, never>

type FormTag = "input" | "select" | "textarea"

type PartHTMLProps<T extends Tag> = T extends FormTag
  ? HTMLProps<T>
  : Omit<HTMLProps<T>, "defaultChecked" | "defaultValue">

export type ElementProps<T extends PartElement, Own = EmptyState, State = EmptyState> = T extends Tag
  ? Assign<PartHTMLProps<T>, Own & PolymorphicProps<State>> & RefAttributes<ElementOf<T>>
  : Assign<ComponentProps<T>, Own & PolymorphicProps<State>>
