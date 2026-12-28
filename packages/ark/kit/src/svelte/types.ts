import type { Component, Snippet } from "svelte"
import type { HTMLAttributes, SvelteHTMLElements } from "svelte/elements"
import type { AnyRecord } from "../core/types.js"

export type Tag = keyof SvelteHTMLElements & string

export type PartElement = Tag | Component<any, any, any>

export type Assign<T, U> = Omit<T, keyof U> & U

export type EmptyState = Record<never, never>

export type HTMLProps<T extends Tag> = SvelteHTMLElements[T]

/** Props to spread on an element or a component. */
export type SpreadProps = Omit<HTMLAttributes<any>, "id"> & { id?: string | undefined }

/** Returns the part's props to spread, with yours merged in. */
export type PropsFn = (props?: AnyRecord) => SpreadProps

export interface PolymorphicProps<State = EmptyState> {
  children?: Snippet | undefined
  /** Render the child as the part: `{#snippet asChild(props)}<a {...props()}>…</a>{/snippet}`. */
  asChild?: Snippet<[PropsFn]> | undefined
  /** `asChild` that also gets the part's state: `{#snippet render(props, state)}`. */
  render?: Snippet<[PropsFn, State]> | undefined
}

export interface RefAttribute {
  /** The part's element: `bind:ref`. */
  ref?: Element | null | undefined
}

/** A component whose `Bind` props work with `bind:`. */
export type PartComponent<P extends AnyRecord, Bind extends string = ""> = Component<P, {}, Bind>

export type ElementProps<T extends PartElement, Own = EmptyState, State = EmptyState> = T extends Tag
  ? Assign<HTMLProps<T>, Own & PolymorphicProps<State> & RefAttribute>
  : T extends Component<infer P, any, any>
    ? Assign<P, Own & PolymorphicProps<State> & RefAttribute>
    : Own & PolymorphicProps<State> & RefAttribute

/** The props that work with `bind:`: those with a `default` counterpart. */
export type ModelKeys<P> = {
  [K in keyof P & string]: `default${Capitalize<K>}` extends keyof P ? K : never
}[keyof P & string]

export type MaybeGetter<T> = T | (() => T)
