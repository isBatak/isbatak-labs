import { mergeProps } from "@zag-js/core"
import { callbacksOf, modelsOf, readUpdate } from "../core/model.js"
import type { AnyRecord } from "../core/types.js"
import type { MaybeGetter } from "./types.js"

export const access = <T>(value: MaybeGetter<T>): T => (typeof value === "function" ? (value as () => T)() : value)

/** The listed props that are set, or all of them without a list. */
export function pick(props: AnyRecord, keys: readonly string[] = Object.keys(props)) {
  const picked: AnyRecord = {}
  for (const key of keys) {
    const value = props[key]
    if (value !== undefined) picked[key] = value
  }
  return picked
}

/** Every prop but the excluded ones and Svelte's own, attachments too. */
export function omit(props: AnyRecord, excluded: ReadonlySet<string>) {
  const rest: Record<PropertyKey, unknown> = {}
  for (const key of Reflect.ownKeys(props)) {
    if (typeof key === "string" && (excluded.has(key) || key.startsWith("$$"))) continue
    rest[key] = props[key as string]
  }
  return rest as AnyRecord
}

/** The listed props as getters, so each one is read where it is used. */
export function view(source: () => AnyRecord, keys: readonly string[]) {
  const viewed: AnyRecord = {}
  for (const key of keys) Object.defineProperty(viewed, key, { enumerable: true, get: () => source()[key] })
  return viewed
}

/** Writes a prop the parent passed with `bind:`, which gives it a setter. */
export const setterOf = (props: AnyRecord, key: string) => Object.getOwnPropertyDescriptor(props, key)?.set

export const mergeInput = mergeProps as (...sources: AnyRecord[]) => AnyRecord

/** `bind:` for every prop with a `default` counterpart: writes the bound ones from the machine's callbacks. */
export function createBindings(keys: readonly string[]) {
  const models = modelsOf(keys)
  const callbacks = callbacksOf(keys)
  return (props: AnyRecord, given: AnyRecord) => {
    const bound = models.filter((key) => setterOf(given, key))
    if (!bound.length) return props
    for (const callback of callbacks) {
      const own = props[callback]
      props[callback] = (details: unknown, ...rest: unknown[]) => {
        own?.(details, ...rest)
        for (const key of bound) {
          const update = readUpdate(key, callback, details, callbacks)
          if (update) setterOf(given, key)?.call(given, update.value)
        }
      }
    }
    return props
  }
}
