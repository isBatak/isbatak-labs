import type { AnyRecord } from "../core/types"

export type MaybeAccessor<T> = T | (() => T)

export const access = <T>(value: MaybeAccessor<T>): T => (typeof value === "function" ? (value as () => T)() : value)

/** The listed props that are set, read now. Leaves the others alone, so `children` is not created twice. */
export function pick(props: AnyRecord, keys: readonly PropertyKey[] = []) {
  const picked: AnyRecord = {}
  for (const key of keys as readonly string[]) if (key in props) picked[key] = props[key]
  return picked
}

/** The listed props as getters, so each one is read where it is used. */
export function view(source: () => AnyRecord, keys: readonly PropertyKey[] = []) {
  const props: AnyRecord = {}
  for (const key of keys as readonly string[]) {
    Object.defineProperty(props, key, { enumerable: true, configurable: true, get: () => source()[key] })
  }
  return props
}
