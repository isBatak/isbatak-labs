import type {
  AllowedComponentProps,
  Component,
  ComponentCustomProps,
  ComponentPublicInstance,
  NativeElements,
  VNodeProps,
} from "vue"
import type { AnyRecord } from "../core/types"

export type Tag = keyof NativeElements & string

export type PartElement = Tag | Component

type Assign<T, U> = Omit<T, keyof U> & U

type EmptyState = Record<never, never>

type FormTag = "input" | "select" | "textarea"

export interface PolymorphicProps {
  /** Give the part's props to the child in place of rendering an element: `<Trigger as-child><a>…</a></Trigger>`. */
  asChild?: boolean | undefined
}

export interface PolymorphicSlots<State = EmptyState> {
  default?: () => any
  /** Render another element with the part's props and state: `<template #render="{ props, state }">`. */
  render?: (scope: { props: AnyRecord; state: State }) => any
}

/** A component, for templates, JSX and `h`. */
export type PartComponent<P, S> = new (props: P & VNodeProps & AllowedComponentProps & ComponentCustomProps) => Omit<
  ComponentPublicInstance,
  "$props" | "$slots"
> & {
  $props: P & VNodeProps & AllowedComponentProps & ComponentCustomProps
  $slots: S
}

type PartHTMLProps<T extends Tag> = T extends FormTag
  ? NativeElements[T]
  : Omit<NativeElements[T], "defaultChecked" | "defaultValue">

export type ElementProps<T extends PartElement, Own = EmptyState> = T extends Tag
  ? Assign<PartHTMLProps<T>, Own & PolymorphicProps>
  : T extends new (...args: any[]) => { $props: infer P }
    ? Assign<P, Own & PolymorphicProps>
    : T extends (props: infer P extends AnyRecord, ...args: any[]) => unknown
      ? Assign<P, Own & PolymorphicProps>
      : Own & PolymorphicProps

/** The props that work with `v-model`: those with a `default` counterpart. */
type ModelKeys<P> = { [K in keyof P & string]: `default${Capitalize<K>}` extends keyof P ? K : never }[keyof P & string]

type MainModel<P, Def> = Def extends { model: infer K extends keyof P }
  ? K
  : "checked" extends ModelKeys<P>
    ? "checked" & keyof P
    : "pressed" extends ModelKeys<P>
      ? "pressed" & keyof P
      : "value" extends ModelKeys<P>
        ? "value" & keyof P
        : never

/** `v-model` and `v-model:<prop>` for a primitive's props. */
export type ModelProps<P, Def> = {
  [K in ModelKeys<P> as `onUpdate:${K}`]?: ((value: Exclude<P[K], undefined>) => void) | undefined
} & ([MainModel<P, Def>] extends [never]
  ? {}
  : {
      modelValue?: P[MainModel<P, Def>] | undefined
      "onUpdate:modelValue"?: ((value: Exclude<P[MainModel<P, Def>], undefined>) => void) | undefined
    })
