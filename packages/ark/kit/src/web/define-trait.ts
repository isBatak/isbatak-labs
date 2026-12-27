import type { AttributeType } from "./attributes"
import type { AnyRecord } from "../core/types"

export interface Scope<Api = AnyRecord, Service = unknown> {
  api: Api
  service: Service
}

/** What a trait sees of its `Root` element. Read `api` and `props` where they are used: both change over time. */
export interface TraitContext<Props = AnyRecord> {
  readonly element: HTMLElement
  readonly api: any
  readonly service: any
  /** The trait's own props, from the `Root` element. */
  readonly props: Props
  /** Renders the parts again, such as when the trait's own state changed. */
  update: () => void
}

export interface PartContext {
  /** The element the part binds. */
  element: HTMLElement
  /** The part's own props, after `resolve`. */
  props: AnyRecord
}

/** How a trait changes one part. */
export interface PartPatch {
  /** Replaces `api.get<Part>Props`. */
  getProps?: ((props: AnyRecord) => AnyRecord) | undefined
  /** Merged after the part's getter. Event handlers from both run. */
  props?: AnyRecord | undefined
}

/** One `Root`'s use of a trait. */
export interface TraitInstance {
  /** Props for the machine. The element's own win. */
  input?: (() => AnyRecord | undefined) | undefined
  /** Runs before the parts render, each time the api changes. */
  update?: (() => void) | undefined
  /** Runs for every part each time it renders. */
  part?: ((name: string, ctx: PartContext) => PartPatch | undefined) | undefined
  /** Runs when a part leaves the `Root`. */
  release?: ((element: HTMLElement) => void) | undefined
  /** Runs when the `Root` leaves the document. */
  stop?: (() => void) | undefined
}

/**
 * A piece of behaviour composed into the parts, such as presence. `setup` runs when a `Root` connects and returns what
 * the trait does for it. `props` lists the `Root` props the trait takes, which don't reach the machine; `attributes`
 * types the ones that are attributes too.
 */
export interface Trait<Props extends AnyRecord = {}> {
  name: string
  props?: readonly (keyof Props & string)[] | undefined
  attributes?: Partial<Record<keyof Props & string, AttributeType>> | undefined
  setup: (root: TraitContext<Props>) => TraitInstance
}

export type AnyTrait = Trait<any>

type UnionToIntersection<U> = (U extends unknown ? (u: U) => void : never) extends (i: infer I) => void ? I : never

/** The `Root` props a list of traits adds. */
export type TraitProps<T extends readonly AnyTrait[]> = [T[number]] extends [never]
  ? {}
  : UnionToIntersection<T[number] extends Trait<infer P> ? Partial<P> : never>

/** Types a trait. Returns it unchanged. */
export function defineTrait<Props extends AnyRecord = {}>(trait: Trait<Props>) {
  return trait
}
