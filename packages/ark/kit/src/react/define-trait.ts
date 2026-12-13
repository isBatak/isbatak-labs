import type { ReactNode, Ref } from "react"
import type { AnyRecord } from "./types"

/** What a `Root` shares with its parts, and what `Parts.use` returns. */
export interface Scope<Api = AnyRecord, Service = unknown> {
  api: Api
  service: Service
}

/** The scope a trait sees: the Root's own, plus the scope of the nearest `Root` of the same parts around it. */
export interface TraitContext<Props = AnyRecord> extends Scope<any, any> {
  parent: Scope<any, any> | undefined
  props: Props
}

export interface PartContext<State = unknown> extends Scope<any, any> {
  parent: Scope<any, any> | undefined
  /** The part's own props, after `resolve`. */
  props: AnyRecord
  /** What the trait's `scope` returned for this Root. `undefined` for a part outside `Root`. */
  state: State | undefined
}

/** How a trait changes one part. Every field is optional. */
export interface PartPatch {
  /** Replaces `api.get<Part>Props`, such as a submenu trigger item asking its parent menu. */
  getProps?: ((props: AnyRecord) => AnyRecord) | undefined
  /** Merged after the part's getter and before the user's props. */
  props?: AnyRecord | undefined
  /** Composed with the user's ref. */
  ref?: Ref<any> | undefined
  /** Render nothing, such as content that is not mounted yet. */
  unmount?: boolean | undefined
  /** Wraps the rendered element, such as in `<Activity>`. */
  wrap?: ((element: ReactNode) => ReactNode) | undefined
}

/**
 * A piece of behaviour composed into the parts, such as presence, a field, the locale or a parent menu. Every stage is
 * optional and runs in the order the traits are listed:
 *
 * 1. `input(props)` runs in `Root` and `Parts.use` before the machine starts and returns props for it, such as `dir`
 *    from the locale. The user's props win.
 * 2. `scope(ctx)` runs in `Root` once the api exists and returns state for the parts, such as a presence machine.
 * 3. `provide(children, ctx)` wraps what `Root` renders, such as in a React context for another component.
 * 4. `part(name, ctx)` runs in every part and returns a `PartPatch`, or nothing to leave the part alone.
 *
 * `input` and `scope` run during render, every render, so they may call hooks. `props` lists the `Root` props the trait
 * takes, which reach neither the machine nor the element.
 */
export interface Trait<Props extends AnyRecord = {}, State = unknown> {
  name: string
  props?: readonly (keyof Props & string)[] | undefined
  input?: ((props: Props) => AnyRecord | undefined) | undefined
  scope?: ((ctx: TraitContext<Props>) => State) | undefined
  provide?: ((children: ReactNode, ctx: TraitContext<Props> & { state: State }) => ReactNode) | undefined
  part?: ((part: string, ctx: PartContext<State>) => PartPatch | undefined) | undefined
}

export type AnyTrait = Trait<any, any>

type UnionToIntersection<U> = (U extends unknown ? (u: U) => void : never) extends (i: infer I) => void ? I : never

/** The `Root` props a list of traits adds. */
export type TraitProps<T extends readonly AnyTrait[]> = [T[number]] extends [never]
  ? {}
  : UnionToIntersection<T[number] extends Trait<infer P, any> ? Partial<P> : never>

/** Types a trait. Returns it unchanged. */
export function defineTrait<Props extends AnyRecord = {}, State = unknown>(trait: Trait<Props, State>) {
  return trait
}
