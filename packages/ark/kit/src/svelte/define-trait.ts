import type { AnyRecord } from "../core/types.js"
import type { MaybeGetter } from "./types.js"

/** What a `Root` shares with its parts, and what `Parts.useMachine` returns. */
export interface Scope<Api = AnyRecord, Service = unknown> {
  /** The latest api. Read it where you use it, since a destructured `api` stops following the machine. */
  readonly api: Api
  readonly service: Service
}

/** The scope a trait sees: the Root's own, plus the scope of the nearest `Root` of the same parts around it. */
export interface TraitContext<Props = AnyRecord> extends Scope<any, any> {
  readonly parent: Scope<any, any> | undefined
  /** The trait's `Root` props. Read them where they are used, as any Svelte props. */
  readonly props: Props
}

export interface PartContext<State = unknown> extends Scope<any, any> {
  readonly parent: Scope<any, any> | undefined
  /** The part's own props, after `resolve`. */
  readonly props: AnyRecord
  /** What the trait's `useScope` returned for this Root. `undefined` for a part outside `Root`. */
  readonly state: State | undefined
}

/** How a trait or `PartProps` changes one part. Every field is optional. */
export interface PartPatch {
  /** Replaces `api.get<Part>Props`, such as a submenu trigger item asking its parent menu. */
  getProps?: ((props: AnyRecord) => AnyRecord) | undefined
  /** Merged after the part's getter and before the user's props. */
  props?: AnyRecord | undefined
  /** Gets the part's element, and `null` when it unmounts. */
  ref?: ((element: any) => void) | undefined
  /** Render nothing, such as content that is not mounted yet. */
  unmount?: boolean | undefined
}

/**
 * A piece of behaviour composed into the parts, such as presence, a field, the locale or a parent menu. Every stage is
 * optional and runs once, while a component initialises, in the order the traits are listed:
 *
 * 1. `useInput(props)` runs in `Root` and `Parts.useMachine` before the machine starts and returns props for it, such
 *    as `dir` from the locale. The user's props win, and event handlers from both run.
 * 2. `useScope(ctx)` runs in `Root` once the api exists and returns state for the parts, such as a presence machine.
 *    Call Svelte's `setContext` here to share something with the components inside.
 * 3. `part(name, ctx)` runs in every part and returns a `PartPatch`, or nothing to leave the part alone. Return a
 *    getter to keep the patch reactive. `setContext` works here too.
 *
 * Read `ctx.api` and `ctx.props` inside the getter rather than destructuring `ctx`, or they stop updating.
 *
 * `props` lists the `Root` props the trait takes, which reach neither the machine nor the element. A trait is shorthand:
 * the same composition is open through `Parts.useMachine`, `Parts.RootProvider` and `Parts.PartProps`.
 */
export interface Trait<Props extends AnyRecord = {}, State = unknown> {
  name: string
  props?: readonly (keyof Props & string)[] | undefined
  useInput?: ((props: Props) => MaybeGetter<AnyRecord | undefined>) | undefined
  useScope?: ((ctx: TraitContext<Props>) => State) | undefined
  part?: ((part: string, ctx: PartContext<State>) => MaybeGetter<PartPatch | undefined>) | undefined
}

export type AnyTrait = Trait<any, any>

/** A patch for one part, or a function of the part's own props, such as an item's `value`. */
export type PartPatchInput = PartPatch | ((props: AnyRecord) => PartPatch | undefined)

/** Patches by part name, for `Parts.PartProps` and the `parts` prop of `Root` and `RootProvider`. */
export type PartPatches<Name extends string = string> = { [K in Name]?: PartPatchInput }

type UnionToIntersection<U> = (U extends unknown ? (u: U) => void : never) extends (i: infer I) => void ? I : never

/** The `Root` props a list of traits adds. */
export type TraitProps<T extends readonly AnyTrait[]> = [T[number]] extends [never]
  ? {}
  : UnionToIntersection<T[number] extends Trait<infer P, any> ? Partial<P> : never>

/** Types a trait. Returns it unchanged. */
export function defineTrait<Props extends AnyRecord = {}, State = unknown>(trait: Trait<Props, State>) {
  return trait
}
