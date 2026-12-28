export type AnyRecord = Record<string, any>

type EmptyState = Record<never, never>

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
