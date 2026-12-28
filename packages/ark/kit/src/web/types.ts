import type { ApiOf, OwnOf } from "../core/define-primitive"
import type { PartKeys, ServiceOf } from "../core/part-types"
import type { PartName, PartPropsOf } from "../core/types"
import type { AttributeType } from "./attributes"

type AttributesOf<P> = { [K in keyof P & string]?: AttributeType }

interface ElementConfig {
  /** The custom element's name, such as `"ui-tabs-trigger"`. */
  tag: string
  /**
   * The native element inside that the part binds, such as `"button"`, so it keeps its own behaviour. The first match
   * is taken. Without it, the part binds the custom element.
   */
  child?: string | undefined
}

export interface RootConfig<P> extends ElementConfig {
  /** The props that are attributes too, with their type. `defaultValue` is read from `default-value`. */
  attributes?: AttributesOf<P> | undefined
}

export interface PartConfig<Api, P> extends RootConfig<P> {
  /** The part's own props. Defaults to the list the source exports as `<part>Props`, such as `itemProps`. */
  props?: readonly (keyof P)[]
  /** The part around this one whose own props it takes, such as `"item"` for an item's trigger. */
  from?: string
  /** Its own props outside the part in `from`, which otherwise warns. */
  fallback?: { [K in keyof P]?: unknown }
  resolve?: (own: P, api: Api) => P
}

export type ElementsConfig<M, D, Extra> = {
  [K in keyof D]: K extends "root"
    ? string | RootConfig<OwnOf<M> & Extra>
    : K extends PartName<ApiOf<M>> & string
      ? string | PartConfig<ApiOf<M>, PartPropsOf<ApiOf<M>, K>>
      : never
}

type TagOf<Def> = Def extends { tag: infer T extends string } ? T : Def extends string ? Def : never

type AttributeKeys<Def> = Def extends { attributes: infer A } ? keyof A : never

/** A property of `HTMLElement`, such as `id` or `dir`, keeps its own type. */
type OwnProperties<P> = { -readonly [K in Exclude<keyof P, keyof HTMLElement>]?: P[K] | undefined }

type DetailOf<F> = NonNullable<F> extends (details: infer D, ...rest: any[]) => unknown ? D : undefined

type EventsOf<P> = {
  [K in keyof P as K extends `on${infer N}` ? Lowercase<N> : never]-?: CustomEvent<DetailOf<P[K]>>
}

interface TypedEvents<E> {
  addEventListener<K extends keyof E & string>(
    type: K,
    listener: (event: E[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void
}

/** The typed events come first, so they win over the catch-all of `HTMLElement`. */
export type RootElement<M, Extra = {}> = TypedEvents<EventsOf<OwnOf<M> & Extra>> &
  HTMLElement &
  OwnProperties<OwnOf<M> & Extra> & {
    /** The api, to read and change the state from script. `undefined` while the element is outside the document. */
    readonly api: ApiOf<M> | undefined
    /** The Zag service of a machine, or the controller. */
    readonly service: ServiceOf<M> | undefined
    /** Calls `listener` with the api after the parts render, and returns a function that stops it. */
    subscribe: (listener: (api: ApiOf<M>) => void) => () => void
  }

type PartElement<M, K extends string, Def> = HTMLElement &
  OwnProperties<
    Pick<PartPropsOf<ApiOf<M>, K>, (PartKeys<M, K, Def> | AttributeKeys<Def>) & keyof PartPropsOf<ApiOf<M>, K>>
  >

type Constructor<E> = { new (): E; prototype: E }

export type Parts<M, D, Extra> = {
  [K in keyof D & string as Capitalize<K>]: Constructor<
    K extends "root" ? RootElement<M, Extra> : PartElement<M, K, D[K]>
  >
} & {
  /** Registers the elements, once per tag. Does nothing on the server. */
  define: () => void
  readonly [tags]?: { [K in keyof D & string as TagOf<D[K]>]: K }
}

declare const tags: unique symbol

/**
 * The elements by tag, for `HTMLElementTagNameMap`:
 * `declare global { interface HTMLElementTagNameMap extends ElementsOf<typeof Tabs> {} }`
 */
export type ElementsOf<P> = P extends { readonly [tags]?: infer Names }
  ? {
      [T in keyof NonNullable<Names>]: Capitalize<NonNullable<Names>[T] & string> extends infer C extends keyof P
        ? P[C] extends Constructor<infer E>
          ? E
          : never
        : never
    }
  : never
